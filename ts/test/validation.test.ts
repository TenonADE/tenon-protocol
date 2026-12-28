import { describe, expect, it } from "vitest";
import messages from "../../fixtures/valid/messages.json" with { type: "json" };
import {
  canRespondToItem, decodeCommand, decodeEntity, decodeEvent, decodeItem, decodeMessage, sessionConfigError,
} from "../src/index.js";
import type { ApprovalItem, QuestionItem, Runtime, SessionConfig, ToolItem } from "../src/index.js";

const base = { id: "i", turnId: "t" };
const tool: ToolItem = {
  ...base, type: "tool", kind: "read", status: "running", title: "Read", locations: [], content: [], rawInput: null,
};
const request = { ...base, parentItemId: "tool", status: "pending", prompt: "确认？" } as const;
const approval: ApprovalItem = { ...request, type: "approval", options: ["allowOnce", "deny"] };
const question: QuestionItem = {
  ...request, type: "question", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
  multiSelect: false, allowFreeText: false, secret: false,
};
const answer = { selected: ["a"], text: "" };
const event = { type: "ItemUpdated", sessionId: "s", seq: 1 };

describe("条目约束", () => {
  it("插话可单独标出插件、子任务和其他会话，旧消息不带来源", () => {
    const message = { ...base, type: "userMessage", status: "completed", text: "hello" };
    expect(decodeItem(message)).toEqual(message);
    for (const origin of [{ kind: "plugin", pluginId: "probe" }, { kind: "delegation", delegationId: "d" },
      { kind: "session", sessionId: "s", remote: true }]) {
      expect(decodeItem({ ...message, origin })).toEqual({ ...message, origin });
      expect(() => decodeItem({ ...message, origin: { kind: origin.kind } })).toThrow(TypeError);
    }
  });

  it("异步回答待确认或过期时保留提交内容，密文只留标记", () => {
    const submitted = { ...question, submission: { answer } };
    expect(decodeItem(submitted)).toEqual(submitted);
    expect(canRespondToItem(submitted, { type: "AnswerQuestion", sessionId: "s", questionId: question.id, answer })).toBe(false);
    expect(decodeItem({ ...submitted, status: "expired" })).toMatchObject({ submission: { answer } });
    expect(decodeItem({ ...question, secret: true, submission: {} })).toBeDefined();
    expect(() => decodeItem({ ...submitted, secret: true })).toThrow(TypeError);
    expect(() => decodeItem({ ...submitted, status: "answered", answer })).toThrow(TypeError);
  });

  it("缺少原文的运行卡仍可由 v4 解码", () => {
    const item = { ...base, type: "subagent", status: "running", task: "Original subtask text pending", taskPending: true, childSessionId: "sub" };
    expect(decodeItem(item)).toEqual(item);
  });

  it.each([
    { type: "userMessage", status: "completed", text: "" },
    { type: "userMessage", status: "running", text: "Hi" },
    { type: "agentMessage", status: "running" },
    { type: "reasoning", status: "running", text: null },
    { type: "plan", status: "running", steps: [{ text: "missing status" }] },
    { ...tool, locations: [{ path: "a", line: 0 }] },
    { ...tool, kind: "execute", output: "" },
    { ...tool, kind: "execute", command: "pwd" },
    { ...tool, exitCode: 0 },
    { ...tool, content: [{ type: "markdown", text: 1 }] },
    { ...tool, content: [{ type: "ref", uri: "?", title: "X", mimeType: "text/plain" }] },
    { ...tool, content: [{ type: "diff", path: "a", hunks: [], additions: -1, deletions: 0, truncated: false }] },
    { ...tool, content: [{ type: "diff", path: "a", hunks: [
      { oldStart: 0, newStart: 1, oldText: "", newText: "x" },
    ], additions: 1, deletions: 0, truncated: false }] },
    { type: "subagent", status: "completed", task: "Read", childSessionId: "sub" },
    { type: "subagent", status: "running", task: "Read" },
    { type: "subagent", status: "running", task: "", childSessionId: "sub", reason: "Unavailable" },
    { type: "subagent", status: "failed", task: "", childSessionId: "sub" },
    { type: "subagent", status: "completed", task: "", childSessionId: "sub", result: "OK" },
    { type: "subagent", status: "completed", task: "", childSessionId: "sub", reason: "Unavailable" },
    { type: "compaction", status: "completed", afterTokens: -1 },
    { type: "error", status: "failed", message: "bad" },
    { type: "notice", status: "completed", text: "" },
    { ...approval, parentItemId: "" },
    { ...approval, options: [] },
    { ...approval, options: ["deny", "deny"] },
    { ...approval, status: "answered" },
    { ...approval, decision: "deny" },
    { ...approval, status: "answered", decision: "allowAlways" },
    { ...approval, diffs: [{ type: "diff", path: "a" }] },
    { ...approval, grant: { rules: [] } },
    { ...approval, answeredOn: { name: "Mac" } },
    { ...question, answeredOn: { name: "Mac" } },
    { ...question, parentItemId: "" },
    { ...question, options: [] },
    { ...question, options: [{ id: "a", label: "A" }, { id: "a", label: "B" }] },
    { ...question, status: "answered" },
    { ...question, status: "expired", answer },
    { ...question, status: "answered", secret: true, answer },
    { ...question, status: "answered", answer: { selected: ["unknown"], text: "" } },
    { ...question, status: "answered", answer: { selected: ["a", "b"], text: "" } },
    { ...question, status: "answered", answer: { selected: [], text: "free" } },
  ])("单独解码和事件内均拒绝无效 $type (%#)", fields => {
    const item = { ...base, ...fields };
    expect(() => decodeItem(item)).toThrow(TypeError);
    expect(() => decodeEvent({ ...event, item })).toThrow(TypeError);
  });

  it.each(["read", "edit", "delete", "move", "search", "execute", "think", "fetch", "switch_mode", "other"])(
    "工具 %s 保留任意 JSON 输入，忽略陌生的内容块", kind => {
      const rawInput = { type: "Future", nested: [false, 3.5, "str", null, { other: true }] };
      const extra = kind === "execute" ? { command: "pwd", output: "" } : {};
      const item = { ...tool, kind, rawInput, ...extra };
      expect(decodeItem({ ...item, content: [{ type: "Future" }] })).toStrictEqual(item);
    },
  );

  it.each([
    { status: "failed" },
    { status: "completed", result: "OK" },
  ])("任务原文不可用时保留子任务终态 $status，原因与结果原文分开", fields => {
    const item = { ...base, type: "subagent", task: "", childSessionId: "sub", reason: "任务原文不可用", ...fields };
    expect(decodeItem(item)).toEqual(item);
    expect(decodeEvent({ ...event, item })).toEqual({ ...event, item });
  });

  it("拒绝空增量和非法用量", () => {
    expect(() => decodeEvent({ ...event, type: "ItemDelta", itemId: "i", field: "text", delta: "" })).toThrow();
    const usage = { ...event, type: "UsageUpdated", runId: "r", inputTokens: 0, outputTokens: 1 };
    expect(decodeEvent(usage)).toEqual(usage);
    expect(() => decodeEvent({ ...usage, contextUsedTokens: -1 })).toThrow();
    expect(() => decodeEvent({ ...usage, contextLimitTokens: 0 })).toThrow();
  });

  it("不接受同一条目的多个版本或超出快照范围的用量", () => {
    const result = { type: "Snapshot", sessionId: "s", cursor: 1, entities: [], items: [tool] };
    const usage = { ...event, type: "UsageUpdated", runId: "r", inputTokens: 5, outputTokens: 1 };
    for (const invalid of [
      { items: [tool, { ...tool, status: "completed" }] },
      { usage: { ...usage, seq: 2 } },
      { usage: { ...usage, sessionId: "else" } },
    ]) {
      expect(() => decodeMessage({ type: "Response", requestId: "req", result: { ...result, ...invalid } })).toThrow(TypeError);
    }
  });

  it("开始事件只能指向本会话且状态为运行中", () => {
    const session = { type: "Session", id: "other", kind: "main", readOnly: false, canDelegate: true, config: {}, projectId: "p", runtimeId: "r" };
    const run = { type: "Run", id: "run", sessionId: "s", runtimeId: "r", nativeSessionId: "n", status: "completed" };
    const turn = { type: "Turn", id: "t", runId: "run", text: "Hi", config: {}, status: "failed" };
    for (const invalid of [
      { type: "SessionCreated", session }, { type: "RunStarted", run }, { type: "TurnStarted", turn },
    ]) {
      expect(() => decodeEvent({ ...event, ...invalid })).toThrow(TypeError);
    }
  });
});

describe("审批和回答", () => {
  it("只接受待处理条目提供的真实选项，拒绝越权和过期回答", () => {
    const command = { type: "DecideApproval", approvalId: "i", sessionId: "s", decision: "allowOnce" } as const;
    expect(canRespondToItem(approval, command)).toBe(true);
    expect(canRespondToItem(approval, { ...command, decision: "allowAlways" })).toBe(false);
    expect(canRespondToItem(approval, { ...command, approvalId: "else" })).toBe(false);
    expect(canRespondToItem({ ...approval, status: "expired" }, command)).toBe(false);
    expect(canRespondToItem(question, command)).toBe(false);
    for (const decision of ["allowOnce", "allowSession", "allowAlways", "deny", "cancel"] as const) {
      expect(decodeCommand({ ...command, decision })).toEqual({ ...command, decision });
      expect(canRespondToItem({ ...approval, options: [decision] }, { ...command, decision })).toBe(true);
    }
  });

  it("按选项 ID 校验单选、多选、纯文本和混合回答", () => {
    const command = { type: "AnswerQuestion", questionId: "i", sessionId: "s", answer } as const;
    const both = { selected: ["a", "b"], text: "补充" };
    expect(canRespondToItem(question, command)).toBe(true);
    expect(canRespondToItem({ ...question, status: "answered", answer }, command)).toBe(false);
    expect(canRespondToItem(question, { ...command, answer: both })).toBe(false);
    expect(canRespondToItem({ ...question, multiSelect: true, allowFreeText: true }, { ...command, answer: both })).toBe(true);
    for (const selected of [[], ["a", "a"]]) {
      expect(() => decodeCommand({ ...command, answer: { selected, text: "" } })).toThrow(TypeError);
    }
    const secret = { ...question, secret: true, allowFreeText: true, options: [] };
    const free = { selected: [], text: "example" };
    expect(canRespondToItem(secret, { ...command, answer: free })).toBe(true);
    expect(decodeItem({ ...secret, status: "answered" })).not.toHaveProperty("answer");
    const item = { ...secret, status: "answered", answer: free };
    expect(() => decodeMessage({ type: "StreamData", streamId: "st", event: { ...event, item } })).toThrow();
    const result = { type: "Snapshot", sessionId: "s", cursor: 1, entities: [], items: [item] };
    expect(() => decodeMessage({ type: "Response", requestId: "req", result })).toThrow();
  });
});

describe("会话配置", () => {
  const runtime = messages.find(message => message.result?.type === "ListRuntimesResult")!.result!.runtimes![0] as Runtime;

  it("探测状态兼容旧目录，只有失败时携带简短原因", () => {
    const legacy = { ...runtime };
    delete legacy.discoveryStatus;
    expect(decodeEntity(legacy)).toStrictEqual(legacy);
    const pending = { ...runtime, models: [], discoveryStatus: "discovering" };
    expect(decodeMessage({ type: "RuntimeUpdated", runtime: pending })).toMatchObject({ runtime: pending });
    for (const invalid of [
      { ...pending, discoveryStatus: "failed" },
      { ...pending, discoveryStatus: "failed", discoveryError: "" },
      { ...pending, discoveryStatus: "failed", discoveryError: "x".repeat(161) },
      { ...pending, discoveryStatus: "failed", discoveryError: "error\ntrace" },
      { ...pending, discoveryError: "stale" },
      { ...runtime, discoveryError: "stale" },
    ]) {
      expect(() => decodeMessage({ type: "RuntimeUpdated", runtime: invalid })).toThrow(TypeError);
    }
  });

  it("拒绝有歧义的模型或不可用的默认选项", () => {
    const [model] = runtime.models;
    const [select] = model.optionDescriptors;
    for (const models of [
      [model, model],
      [{ ...model, optionDescriptors: [select, select] }],
      [{ ...model, optionDescriptors: [{ ...select, defaultValue: "unknown" }] }],
    ]) {
      const invalid = { ...runtime, models };
      expect(() => decodeEntity(invalid)).toThrow(TypeError);
      expect(() => decodeMessage({ type: "RuntimeUpdated", runtime: invalid })).toThrow(TypeError);
      const result = { type: "ListRuntimesResult", runtimes: [invalid] };
      expect(() => decodeMessage({ type: "Response", requestId: "req", result })).toThrow(TypeError);
    }
  });

  it("仅支持只读的原生子会话，必须指明父会话和父卡片", () => {
    const child = {
      type: "Session", id: "sub", kind: "subagent", projectId: "p", runtimeId: "r", config: {},
      readOnly: true, canDelegate: false, parentSessionId: "parent", parentItemId: "card",
    };
    expect(decodeEntity(child)).toEqual(child);
    for (const changed of [
      { readOnly: false }, { canDelegate: true }, { parentSessionId: undefined }, { parentItemId: undefined }, { kind: "main" },
    ]) {
      expect(() => decodeEntity({ ...child, ...changed })).toThrow(TypeError);
    }
  });

  it("模型和选项必须匹配 Runtime 的描述，保留布尔 false", () => {
    const config = { modelId: "demo", options: { effort: "high", fast: false } };
    expect(sessionConfigError(runtime, config)).toBeUndefined();
    expect(sessionConfigError(runtime, {})).toBeUndefined();
    expect(sessionConfigError(runtime, { modelId: "missing" })?.type).toBe("CommandError");
    const invalid: SessionConfig["options"][] = [{ effort: false }, { effort: "unknown" }, { fast: "true" }, { unknown: true }];
    for (const options of invalid) {
      expect(sessionConfigError(runtime, { ...config, options })?.type).toBe("CommandError");
    }
    for (const command of [
      { type: "CreateSession", projectId: "p", runtimeId: "r1" },
      { type: "SendTurn", sessionId: "s", text: "Hi" },
    ]) {
      expect(decodeCommand({ ...command, config })).toStrictEqual({ ...command, config });
      expect(decodeCommand(command)).toStrictEqual(command);
      expect(() => decodeCommand({ ...command, config: { options: config.options } })).toThrow();
      expect(() => decodeCommand({ ...command, config: { ...config, options: { fast: 1 } } })).toThrow();
    }
  });

  it("四档互不替代，计划模式独立于计划展示和权限", () => {
    for (const permissionMode of ["approval-required", "auto-accept-edits", "full-access"] as const) {
      expect(sessionConfigError(runtime, { permissionMode, planMode: true })).toBeUndefined();
    }
    const error = sessionConfigError(runtime, { permissionMode: "auto" });
    expect(error).toEqual({ type: "UnsupportedCapability", runtimeId: "r1", capability: "permissionModes", permissionMode: "auto" });
    expect(decodeMessage({ type: "Error", requestId: "request", error })).toMatchObject({ error });
    const restricted = { ...runtime, capabilities: { ...runtime.capabilities, planMode: false } };
    expect(sessionConfigError(restricted, { planMode: true })).toMatchObject({ capability: "planMode" });
    expect(() => decodeEntity({ ...runtime, capabilities: { ...runtime.capabilities, permissionModes: ["auto", "auto"] } })).toThrow();
  });
});
