import { Ajv } from "ajv";
import capabilities from "../../schema/v1/capabilities.schema.json" with { type: "json" };
import commands from "../../schema/v1/commands.schema.json" with { type: "json" };
import entities from "../../schema/v1/entities.schema.json" with { type: "json" };
import events from "../../schema/v1/events.schema.json" with { type: "json" };
import transport from "../../schema/v1/transport.schema.json" with { type: "json" };
import type { Command, Entity, Message, SessionEvent } from "./generated/protocol.js";
import { checkRange } from "./version.js";

// 这里只读取定位分支和字段所需的关键字。所有值约束由 Ajv 校验。
type Schema = {
  type?: string;
  $ref?: string;
  oneOf?: { $ref: string }[];
  properties?: Record<string, Schema>;
  items?: Schema;
  const?: string;
  enum?: string[];
};
type Document = Schema & { $id: string; title: string; definitions: Record<string, Schema> };

const schemas: Document[] = [transport, commands, entities, events, capabilities];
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
  if (typeof value === "string" && value.length > 0) {
    if (schema.enum && !schema.enum.includes(value)) return skip;
    if (schema.const && schema.const !== value) return skip;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;

  const input = value as Record<string, unknown>;
  if (schema.oneOf) {
    const tag = input.type;
    if (typeof tag !== "string" || !tag) return value; // 缺失或错型的标签交给 Ajv 拒绝。
    for (const { $ref } of schema.oneOf) {
      const [branch, owner] = resolve($ref, doc);
      if (branch.properties?.type.const === tag) return project(value, branch, owner);
    }
    // 未知事件仍占用一个序号，不能随着未知列表项一起跳过。
    if (schema === events) {
      return { type: "unknown-event", sessionId: input.sessionId, seq: input.seq, originalType: tag };
    }
    return skip;
  }

  if (!schema.properties) return value;
  const output: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(schema.properties)) {
    if (!Object.hasOwn(input, key)) continue;
    const item = project(input[key], field, doc);
    if (item === skip) return skip; // 一直传到最近的列表或消息边界。
    output[key] = item;
  }
  return output;
}

export function decoder<T>(schema: Document) {
  const validate = ajv.compile<T>(schema);
  return (input: unknown): T | undefined => {
    const value = project(input, schema, schema);
    if (value === skip) return undefined;
    if (!validate(value)) throw new TypeError(ajv.errorsText(validate.errors));
    return value;
  };
}

export const decodeCommand = decoder<Command>(commands);
export const decodeEntity = decoder<Entity>(entities);
export const decodeEvent = decoder<SessionEvent>(events);
const readMessage = decoder<Message>(transport);

export function decodeMessage(input: unknown): Message | undefined {
  const message = readMessage(input);
  if (message && "versions" in message) {
    checkRange(message.versions);
    if (message.type === "Welcome" &&
        (message.version < message.versions.min || message.version > message.versions.max)) {
      throw new RangeError("Welcome version outside advertised range");
    }
  }
  return message;
}
