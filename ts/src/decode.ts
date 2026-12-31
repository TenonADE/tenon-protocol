import { Ajv } from "ajv";
import { commands, entities, events, formats, items, manifest, schemas, transport, type Document, type Schema } from "./schemas.js";
import type {
  ArtifactFileData, AttentionRef, Command, DelegationTarget, Entity, Message, RemoteRunEvent, SessionEvent,
  SessionItem, SessionPlugin, UploadArtifactFile,
} from "./generated/protocol.js";
import { checkDelegation, checkDelegationTree, checkRemoteLink, delegationItemStatus } from "./delegation.js";
import { isValidBatchResults, isValidQuestionAnswer, unattendedDecision } from "./validation.js";
import { checkAddress, checkRelay, parsePairingLink } from "./connection/pairing.js";
import { checkBase, checkProjectGrants, checkRemoteReceipt } from "./peers.js";
import { checkRange } from "./version.js";

const ajv = new Ajv({ schemas, formats, ownProperties: true });
const skip = Symbol("unknown variant");

function resolve(ref: string, current: Document): [Schema, Document] {
  const [file, name] = ref.split("#/definitions/");
  const doc = file ? schemas.find((entry) => entry.$id === file)! : current;
  return [name ? doc.definitions[name] : doc, doc];
}

function project(value: unknown, schema: Schema, doc: Document): unknown {
  // 安装预览必须完整展示权限声明，清单整体交给 Ajv，不能跳过陌生的贡献或动作字段。
  if (doc === manifest) return value;
  if (schema.$ref) return project(value, ...resolve(schema.$ref, doc));
  // 可置空的引用在非空时仍需按目标结构投影，避免保留图标中的未知字段。
  if (value !== null && schema.anyOf?.length === 2 && schema.anyOf[0].$ref && schema.anyOf[1].type === "null") {
    return project(value, schema.anyOf[0], doc);
  }

  if (Array.isArray(value) && schema.items) {
    const items = schema.items;
    const projected = value.map(item => project(item, items, doc));
    // 丢掉未知的项目限制可能导致按更宽的机器权限执行。
    if (items.$ref === "#/definitions/ProjectGrant" && projected.includes(skip)) return skip;
    return projected.filter(item => item !== skip);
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

  // 表单是按原生字段名索引的对象。保留键，未知字段类型使整份表单不可答。
  if (typeof schema.additionalProperties === "object" && schema.additionalProperties.$ref) {
    const fields: [string, unknown][] = [];
    for (const [key, field] of Object.entries(input)) {
      const item = project(field, schema.additionalProperties, doc);
      if (item === skip) return skip;
      fields.push([key, item]);
    }
    return Object.fromEntries(fields);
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

function checkBindings(plugins: SessionPlugin[]) {
  if (new Set(plugins.map(plugin => plugin.pluginId)).size !== plugins.length) throw new TypeError("Duplicate plugin binding");
  for (const { remoteProjects = [] } of plugins) {
    if (new Set(remoteProjects.map(p => p.peerId + ":" + p.projectId)).size !== remoteProjects.length) {
      throw new TypeError("Duplicate remote project");
    }
  }
}

function checkEntity(entity: Entity) {
  if (entity.type === "Session" && entity.plugins) checkBindings(entity.plugins);
  if (entity.type === "Session" && entity.delegatedFrom) {
    const { sessionId, deviceId, peerId } = entity.delegatedFrom;
    if (peerId ? !deviceId : sessionId === entity.id) throw new TypeError("Invalid delegation source");
  }
  if (entity.type === "Session" && entity.forkedFrom) {
    const { sessionId, replayBudgetTokens, replayedTokens } = entity.forkedFrom;
    if (sessionId === entity.id || (replayBudgetTokens !== undefined && replayedTokens > replayBudgetTokens)) {
      throw new TypeError("Invalid fork source or replay budget");
    }
  }
  if (entity.type === "Session" && entity.topicOf && (entity.topicOf === entity.id ||
      (entity.forkedFrom && entity.forkedFrom.sessionId !== entity.topicOf))) throw new TypeError("Invalid topic owner");
  if (entity.type === "Delegation") checkDelegation(entity);
  if (entity.type !== "Runtime") return;
  if (entity.quota) {
    const { quotaReport, refreshQuota } = entity.capabilities;
    checkIds(entity.quota.windows);
    if ((!quotaReport && !refreshQuota) || entity.quota.windows.some(window =>
      window.source === "query" ? !refreshQuota : !quotaReport)) throw new TypeError("Unsupported quota source");
  }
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

function checkPending(pending: AttentionRef[], delegationId: string, childSessionId?: string, deviceId?: string) {
  const ids = new Set<string>();
  for (const ref of pending) {
    const id = JSON.stringify([ref.deviceId, ref.sessionId, ref.itemId]);
    if (ids.has(id) || (ref.delegationId && ref.delegationId !== delegationId)
      || (ref.agentReviewable && ref.sessionId !== childSessionId)
      || (deviceId && ref.deviceId !== deviceId)) throw new TypeError("Invalid pending reference");
    ids.add(id);
  }
}

function checkItem(item: SessionItem, sessionId?: string) {
  if (item.type === "delegation") {
    const { delegation, receipt } = item;
    checkDelegation(delegation);
    if (item.pending) checkPending(item.pending, delegation.id, delegation.childSessionId, delegation.deviceId);
    if (sessionId && delegation.parentSessionId !== sessionId) throw new TypeError("Delegation outside parent session");
    if (item.status !== delegationItemStatus(delegation.state)) throw new TypeError("Delegation status mismatch");
    if (receipt && (receipt.revision !== delegation.revision
      || (["completed", "failed", "cancelled"].includes(delegation.state) && delegation.state !== receipt.status))) {
      throw new TypeError("Delegation receipt mismatch");
    }
    if (receipt?.deliveredToTurnId && item.notification === "after_turn" && receipt.deliveredToTurnId === item.turnId) {
      throw new TypeError("Deferred receipt delivered to the initiating turn");
    }
  }
  if (item.type === "topicProposal") {
    checkIds(item.topics);
    const started = item.topics.flatMap(topic => topic.topicSessionId ?? []);
    if (new Set(started).size !== started.length || (sessionId && started.includes(sessionId))) {
      throw new TypeError("Invalid proposed topic session");
    }
  }
  if (item.type === "topicResult") {
    const { topicSessionId, mainSessionId, turnId, deliveredToTurnId } = item;
    // 话题侧记在交回的那一轮，主对话侧记在轮次外，只有后者有送达状态。
    if (topicSessionId === mainSessionId || (sessionId === topicSessionId && (!turnId || deliveredToTurnId))
      || (sessionId === mainSessionId && turnId) || (sessionId && sessionId !== topicSessionId && sessionId !== mainSessionId)) {
      throw new TypeError("Invalid topic result");
    }
  }
  if (item.type === "questionBatch" && item.results && !isValidBatchResults(item.questions, item.results)) {
    throw new TypeError("Results do not match question batch");
  }
  if ((item.type === "handoff" && item.fromSessionId === sessionId) || (item.type === "handoffTo" && item.toSessionId === sessionId)) {
    throw new TypeError("Cannot hand off to the same session");
  }
  if (item.type === "approval" && item.decision) {
    if (!item.options.includes(item.decision)) throw new TypeError("Decision not offered by approval");
    if (item.decidedBy === "unattended" && item.decision !== unattendedDecision(item.options)) {
      throw new TypeError("Invalid unattended approval");
    }
  }
  if (item.type === "question") {
    checkIds(item.options);
    if (item.elicitation?.type === "url") {
      const target = new URL(item.elicitation.url);
      if (target.username || target.password) throw new TypeError("Unexpected credentials in elicitation URL");
    }
    if (item.elicitation?.type === "form") {
      for (const field of Object.values(item.elicitation.fields)) {
        if (field.options) checkIds(field.options);
        if ((field.minimum !== undefined && field.maximum !== undefined && field.minimum > field.maximum)
          || (field.minLength !== undefined && field.maxLength !== undefined && field.minLength > field.maxLength)
          || (field.options && field.minItems !== undefined
            && field.minItems > Math.min(field.maxItems ?? Infinity, field.options.length))) {
          throw new TypeError("Invalid form field bounds");
        }
      }
    }
    const answer = item.answer ?? item.submission?.answer;
    if (answer && !isValidQuestionAnswer(item, answer)) {
      throw new TypeError("Answer does not match question");
    }
  }
}

function checkEvent(event: SessionEvent) {
  if (event.type === "ItemAdded" || event.type === "ItemUpdated") checkItem(event.item, event.sessionId);
  if (event.type === "SessionCreated" || event.type === "SessionUpdated") {
    if (event.session.id !== event.sessionId) throw new TypeError("Session ID mismatch");
    checkEntity(event.session);
  }
  if (event.type === "RunStarted" && (event.run.sessionId !== event.sessionId || event.run.status !== "running")) {
    throw new TypeError("Invalid run start");
  }
  if (event.type === "TurnStarted" && event.turn.status !== "running") throw new TypeError("Invalid turn start");
}

function checkArtifactChunk({ data, offset, size, type }: ArtifactFileData | UploadArtifactFile) {
  // 512 KiB 与多一个字节的分片编码后等长，按填充计算实际字节数。
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  const bytes = data.length / 4 * 3 - padding;
  if (data.length % 4 || bytes > 512 * 1024 || offset + bytes > size ||
      (!bytes && (offset < size || (type === "UploadArtifactFile" && size > 0)))) {
    throw new TypeError("Invalid artifact file chunk");
  }
}

function checkCommand(command: Command) {
  if (command.type === "UploadArtifactFile") checkArtifactChunk(command);
  if (command.type === "CreateSession" && command.worktree && !command.projectId) {
    throw new TypeError("A worktree requires a project");
  }
  if ((command.type === "SendTurn" || command.type === "SteerTurn") && command.references?.includes(command.sessionId)) {
    throw new TypeError("Cannot reference the current session");
  }
  const message = command.type === "OpenTopic" ? command.message : command.type === "SendTurn" || command.type === "SteerTurn" ? command : undefined;
  if (message?.referenceTitles && Object.keys(message.referenceTitles).some(id => !message.references?.includes(id))) {
    throw new TypeError("Unexpected session reference title");
  }
  if (message?.partners) checkIds(message.partners);
  // 历史消息保留原引用，新请求只接受当前工作台的两种资源。
  const refs = command.type === "RemoteRunInput" && command.input.type === "send"
    ? command.input.turn.resourceReferences : message?.resourceReferences;
  if (refs?.some(ref => ref.pluginId === "workbench" && ref.kind !== "todo" && ref.kind !== "artifact")) {
    throw new TypeError("Invalid workbench reference");
  }
  const starts = message?.resourceReferences?.filter(ref => ref.start);
  if (starts?.length && (starts.length > 1 || command.type === "SteerTurn")) {
    throw new TypeError("Expected a single todo start on a new turn");
  }
  if (command.type === "AskQuestions") {
    for (const { options } of command.questions) {
      if (new Set(options.map(option => option.label.trim())).size !== options.length) throw new TypeError("Duplicate option label");
    }
  }
  if (command.type === "Delegate" && command.sourceProjectId &&
    !(command.targetPeerId || command.targetDeviceId)) {
    throw new TypeError("A source project requires a remote delegation");
  }
  if (command.type === "OpenRemoteRun" && new Set(command.tools.map(tool => tool.name)).size !== command.tools.length) {
    throw new TypeError("Duplicate remote tool");
  }
  if (command.type === "RemoteRunInput" && command.input.type === "send") {
    const { turn } = command.input;
    if (turn.runId !== command.runId || turn.status !== "running") throw new TypeError("Invalid remote turn");
  }
  if ((command.type === "CreateSession" || command.type === "SetSessionPlugins") && command.plugins) {
    checkBindings(command.plugins);
  }
  if (command.type === "PairPeer") parsePairingLink(command.link);
  if (command.type === "RegisterPeerTarget") {
    if (!command.addresses.length && !command.relay) throw new TypeError("Missing peer address or relay");
    command.addresses.forEach(checkAddress);
    if (command.relay) checkRelay(command.relay);
  }
  if (command.type === "SetPeerGrant" && command.projectOverrides) checkProjectGrants(command.projectOverrides);
  if ("base" in command && command.base && command.type !== "SetInstructionSettings") checkBase(command.base, command.type === "AcceptRemoteDelegation");
  if (command.type === "ResolveDelegationTarget" && command.fetch && !command.base) {
    throw new TypeError("Fetch requires a base");
  }
  if (command.type === "AcceptRemoteDelegation") {
    const { path, rootDeviceId, rootSessionId, canSteer } = command.parentContext;
    if (path[0].sessionId !== rootSessionId || path.some(ref => ref.deviceId !== rootDeviceId)
      || path.at(-1)!.sessionId !== command.key.parentSessionId || (command.notification === "steer" && !canSteer)) {
      throw new TypeError("Invalid remote parent context");
    }
  }
}

function checkTarget(target: DelegationTarget) {
  checkEntity(target.runtime);
  if (target.deviceId !== target.runtime.deviceId) throw new TypeError("Remote Runtime device mismatch");
}

function checkRemoteRunEvent({ turnId, route, data }: RemoteRunEvent) {
  if (data.type === "InputAccepted" && route) throw new TypeError("Child cannot confirm parent input");
  if (data.type === "TurnEnded" && route) throw new TypeError("Child cannot end parent turn");
  if ((data.type === "BackgroundTool" || data.type === "BackgroundChanged" || data.type === "Continued") && route) {
    throw new TypeError("Child cannot report background work");
  }
  if ((data.type === "ItemAdded" || data.type === "ItemUpdated" || data.type === "BackgroundTool") && data.item.turnId && data.item.turnId !== turnId) {
    throw new TypeError("Remote item turn mismatch");
  }
  if (data.type !== "Callback" || data.request.type === "toolCall") return;
  const { request, tool, plan } = data;
  if (request.turnId !== turnId || tool?.id !== request.parentItemId || tool.turnId !== turnId
    || (plan && (plan.turnId !== turnId || request.type !== "approval"))) {
    throw new TypeError("Invalid remote dialog");
  }
  checkItem(request);
}

export const decodeCommand = decoder<Command>(commands, checkCommand);
export const decodeEntity = decoder<Entity>(entities, checkEntity);
export const decodeItem = decoder<SessionItem>(items, checkItem);
export const decodeEvent = decoder<SessionEvent>(events, checkEvent);
const readMessage = decoder<Message>(transport);

export function decodeMessage(input: unknown): Message | undefined {
  const message = readMessage(input);
  if (message?.type === "Request" || message?.type === "PeerCall") checkCommand(message.command);
  if (message?.type === "PeerStreamData") {
    const { event } = message;
    if (event.type === "RemoteRunEvent") checkRemoteRunEvent(event);
    if (event.type === "RemoteReceipt") checkRemoteReceipt(event);
    if (event.type === "RemoteDelegationChanged" && event.pending) {
      checkPending(event.pending, event.key.delegationId, event.childSessionId);
    }
  }
  if (message?.type === "PluginUpdated" && message.plugin && message.plugin.manifest.id !== message.pluginId) {
    throw new TypeError("Plugin ID mismatch");
  }
  if (message?.type === "ArtifactUpdated" && message.artifact && message.artifact.id !== message.artifactId) {
    throw new TypeError("Artifact ID mismatch");
  }
  if (message?.type === "TodoUpdated" && message.todo && message.todo.id !== message.todoId) {
    throw new TypeError("Todo ID mismatch");
  }
  if (message?.type === "RuntimeUpdated") checkEntity(message.runtime);
  if (message?.type === "StreamData") checkEvent(message.event);
  if (message?.type === "Response") {
    const { result } = message;
    if (result.type === "ArtifactFileData") checkArtifactChunk(result);
    if (result.type === "PluginList") checkIds(result.plugins.map(plugin => plugin.manifest));
    if (result.type === "ListRuntimesResult") result.runtimes.forEach(checkEntity);
    if (result.type === "RemoteRuntimes") result.runtimes.forEach(entry => checkEntity(entry.runtime));
    if (result.type === "Session" || result.type === "Delegation" || result.type === "Runtime") checkEntity(result);
    if (result.type === "RuntimeUpdateInfo" && result.canUpdate && result.currentVersion === result.latestVersion) {
      throw new TypeError("Runtime already up to date");
    }
    if (result.type === "ListSessionsResult") result.sessions.forEach(checkEntity);
    if (result.type === "PeerGrant") checkProjectGrants(result.projectOverrides);
    if (result.type === "PeerList" && new Set(result.peers.map(p => p.peerId)).size !== result.peers.length) {
      throw new TypeError("Duplicate peer");
    }
    if (result.type === "DelegationTargets" || result.type === "ResolvedTarget") result.targets.forEach(checkTarget);
    if (result.type === "ResolvedTarget" && result.base) {
      if (result.targets.length !== 1 || !result.targets[0].projectId) throw new TypeError("Ambiguous base target");
      checkBase(result.base, true);
    }
    if (result.type === "RemoteDelegationStatus") checkRemoteLink(result.key, result.delegation);
    if (result.type === "DelegationTree" || result.type === "RemoteDelegationSubtree") {
      const wire = input as { result: { delegations: { deviceId: string; childSessionId?: string }[] } };
      checkDelegationTree(result, wire.result.delegations);
    }
    if (result.type === "SessionInjections") {
      if (result.delegationToolsEnabled && (result.globalDelegationTools === false || result.sessionDelegationTools === false)) {
        throw new TypeError("Delegation tools disabled");
      }
      const total = result.items.reduce((sum, item) => sum + item.estimatedTokens, 0);
      if (result.totalEstimatedTokens !== total) throw new TypeError("Injection total mismatch");
    }
    if (result.type === "Snapshot") {
      const items = [...result.outsideItems ?? [], ...result.items];
      checkIds(items);
      checkIds(items.flatMap(item => item.type === "delegation" ? [item.delegation] : []));
      for (const item of items) checkItem(item, result.sessionId);
      result.entities.forEach(checkEntity);
      if (result.usage && (result.usage.sessionId !== result.sessionId || result.usage.seq > result.cursor)) {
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
