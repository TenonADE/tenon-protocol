import { Ajv } from "ajv";
import capabilities from "../../schema/v1/capabilities.schema.json" with { type: "json" };
import commands from "../../schema/v1/commands.schema.json" with { type: "json" };
import entities from "../../schema/v1/entities.schema.json" with { type: "json" };
import events from "../../schema/v1/events.schema.json" with { type: "json" };
import items from "../../schema/v1/items.schema.json" with { type: "json" };
import transport from "../../schema/v1/transport.schema.json" with { type: "json" };
import type { Command, Entity, Message, SessionEvent, SessionItem } from "./generated/protocol.js";
import { isValidQuestionAnswer } from "./validation.js";
import { checkRange } from "./version.js";

// 这里只读取定位分支和字段所需的关键字。先由 Ajv 校验结构，再核对跨字段关系。
type Schema = {
  type?: string;
  $ref?: string;
  oneOf?: { $ref: string }[];
  anyOf?: Schema[]; // JSON 原始输入和选项值由 Ajv 直接校验，保留所有键。
  properties?: Record<string, Schema>;
  items?: Schema;
  const?: string;
  enum?: string[];
};
type Document = Schema & { $id: string; title: string; definitions: Record<string, Schema> };

const schemas: Document[] = [transport, commands, entities, events, items, capabilities];
const ajv = new Ajv({ schemas, ownProperties: true });
const skip = Symbol("unknown variant");

function resolve(ref: string, current: Document): [Schema, Document] {
  const [file, name] = ref.split("#/definitions/");
  const doc = file ? schemas.find((entry) => entry.$id === file)! : current;
  return [name ? doc.definitions[name] : doc, doc];
}

function project(value: unknown, schema: Schema, doc: Document): unknown {
  if (schema.$ref) return project(value, ...resolve(schema.$ref, doc));

  if (Array.isArray(value) && schema.items) {
    const items = schema.items;
    return value.map((item) => project(item, items, doc)).filter((item) => item !== skip);
  }
  if (typeof value === "string" && value && schema.enum && !schema.enum.includes(value)) return skip;
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;

  const input = value as Record<string, unknown>;
  if (schema.oneOf) {
    const tag = input.type;
    if (typeof tag !== "string" || !tag) return value; // 缺失或错型的标签交给 Ajv 拒绝。
    for (const { $ref } of schema.oneOf) {
      const [branch, owner] = resolve($ref, doc);
      if (branch.properties?.type.const !== tag) continue;
      const projected = project(value, branch, owner);
      if (schema !== events || projected !== skip) return projected;
      break;
    }
    // 陌生的事件、条目或枚举都不能导致订阅丢失序号。
    if (schema === events) {
      return { type: "unknown-event", sessionId: input.sessionId, seq: input.seq, originalType: tag };
    }
    return skip;
  }

  if (!schema.properties) return value;
  const tag = schema.properties.type?.const;
  if (tag && typeof input.type === "string" && input.type && input.type !== tag) return skip;
  const output: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(schema.properties)) {
    if (!Object.hasOwn(input, key)) continue;
    const item = project(input[key], field, doc);
    if (item === skip) return skip; // 一直传到最近的列表或消息边界。
    output[key] = item;
  }
  return output;
}

export function decoder<T>(schema: Document, check?: (value: T) => void) {
  const validate = ajv.compile<T>(schema);
  return (input: unknown): T | undefined => {
    const value = project(input, schema, schema);
    if (value === skip) return undefined;
    if (!validate(value)) throw new TypeError(ajv.errorsText(validate.errors));
    check?.(value);
    return value;
  };
}

function checkIds(values: { id: string }[]) {
  if (new Set(values.map(value => value.id)).size !== values.length) throw new TypeError("Duplicate ID");
}

function checkEntity(entity: Entity) {
  if (entity.type !== "Runtime") return;
  checkIds(entity.models);
  for (const model of entity.models) {
    checkIds(model.optionDescriptors);
    for (const option of model.optionDescriptors) {
      if (option.type !== "select") continue;
      checkIds(option.options);
      if (option.defaultValue !== undefined && !option.options.some(choice => choice.id === option.defaultValue)) {
        throw new TypeError("Unknown default model option");
      }
    }
  }
}

function checkItem(item: SessionItem) {
  if (item.type === "approval" && item.decision && !item.options.includes(item.decision)) {
    throw new TypeError("Decision not offered by approval");
  }
  if (item.type === "question") {
    checkIds(item.options);
    if (item.answer && !isValidQuestionAnswer(item, item.answer)) {
      throw new TypeError("Answer does not match question");
    }
  }
}

function checkEvent(event: SessionEvent) {
  if (event.type === "ItemAdded" || event.type === "ItemUpdated") checkItem(event.item);
  if (event.type === "SessionCreated" && event.session.id !== event.sessionId) throw new TypeError("Session ID mismatch");
  if (event.type === "RunStarted" && (event.run.sessionId !== event.sessionId || event.run.status !== "running")) {
    throw new TypeError("Invalid run start");
  }
  if (event.type === "TurnStarted" && event.turn.status !== "running") throw new TypeError("Invalid turn start");
}

export const decodeCommand = decoder<Command>(commands);
export const decodeEntity = decoder<Entity>(entities, checkEntity);
export const decodeItem = decoder<SessionItem>(items, checkItem);
export const decodeEvent = decoder<SessionEvent>(events, checkEvent);
const readMessage = decoder<Message>(transport);

export function decodeMessage(input: unknown): Message | undefined {
  const message = readMessage(input);
  if (message?.type === "StreamData") checkEvent(message.event);
  if (message?.type === "Response") {
    const { result } = message;
    if (result.type === "ListRuntimesResult") result.runtimes.forEach(checkEntity);
    if (result.type === "Snapshot") {
      checkIds(result.items);
      result.items.forEach(checkItem);
      result.entities.forEach(checkEntity);
      const outside = (event: SessionEvent) => event.sessionId !== result.sessionId || event.seq > result.cursor;
      if ((result.usage && outside(result.usage)) || result.delegations?.some(outside)) {
        throw new TypeError("Event outside snapshot");
      }
    }
  }
  if (message && "versions" in message) {
    checkRange(message.versions);
    if (message.type === "Welcome" &&
        (message.version < message.versions.min || message.version > message.versions.max)) {
      throw new RangeError("Welcome version outside advertised range");
    }
  }
  return message;
}
