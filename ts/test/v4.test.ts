import { describe, expect, it } from "vitest";
import {
  canRespondToItem, decodeCommand, decodeEntity, decodeEvent, decodeItem, decodeMessage, unattendedDecision,
  type AnswerQuestion, type ApprovalItem, type Message, type QuestionItem,
  type Session, type SessionEvent,
} from "../src/index.js";
import { exchange, log } from "./fixtures.js";

const response = (result: unknown) => decodeMessage({ type: "Response", requestId: "req", result });
const runtime = log<Message>("exchanges/runtime").flatMap(frame =>
  frame.type === "RuntimeUpdated" ? [frame.runtime] : []).at(-1)!;

describe("Runtime 目录、额度和 CLI 更新", () => {
  it("单独刷新缺失的 CLI，主动和被动额度共用完整目录通知，更新错误逐字返回", () => {
    const frames = exchange("runtime");
    expect(frames[1]).toMatchObject({ result: { runtimes: [
      { discoveryStatus: "ready" }, { discoveryStatus: "not-installed" }, { discoveryStatus: "not-logged-in" },
    ] } });
    const changes = frames.flatMap(frame => frame.type === "RuntimeUpdated" ? [frame.runtime] : []);
    expect(changes.map(r => [r.id, r.discoveryStatus])).toEqual([
      ["r2", "discovering"], ["r2", "ready"], ["r1", "ready"], ["r1", "ready"],
    ]);
    expect(changes[3].quota?.windows).toEqual([
      changes[2].quota?.windows[0], expect.objectContaining({ id: "weekly", source: "query", remaining: 27 }),
    ]);
    for (const [requestId, result] of [["probe", changes[1]], ["refresh", changes[3]]] as const) {
      expect(frames).toContainEqual({ type: "Response", requestId, result });
    }
    expect(frames).toContainEqual({ type: "Error", requestId: "unsupported",
      error: { type: "UnsupportedCapability", runtimeId: "r2", capability: "refreshQuota" } });
    expect(frames.at(-1)).toMatchObject({
      error: { code: "RuntimeUpdateFailed", message: "Update failed\nInstalled via Homebrew.\n" },
    });
  });

  it("不混淆未安装、未登录、空目录和探测失败", () => {
    const { cliVersion, quota, ...base } = runtime;
    const missing = { ...base, models: [], discoveryStatus: "not-installed" };
    const loggedOut = { ...missing, discoveryStatus: "not-logged-in", cliVersion };
    for (const value of [missing, loggedOut, { ...base, models: [] }]) expect(decodeEntity(value)).toStrictEqual(value);
    for (const value of [
      { ...missing, cliVersion }, { ...missing, quota }, { ...loggedOut, quota },
      { ...loggedOut, models: runtime.models }, { ...missing, discoveryError: "not found" }, { ...base, cliVersion: "" },
    ]) expect(() => decodeEntity(value)).toThrow(TypeError);
  });

  it("每个窗口必须有合法度量、来源、更新时间和唯一 ID，推送与所有查询入口一致", () => {
    const [window] = runtime.quota!.windows;
    const { usedRatio, ...base } = window;
    for (const variant of [
      { ...base, usedRatio: 0 }, { ...base, usedRatio: 1 }, { ...base, remaining: 0, unit: "credits" },
    ]) expect(decodeEntity({ ...runtime, quota: { windows: [variant] } })).toHaveProperty("quota.windows", [variant]);
    const invalid: unknown[] = [
      [base], [window, window], [{ ...window, usedRatio: -1 }], [{ ...window, usedRatio: 1.01 }],
      [{ ...base, remaining: 1 }], [{ ...window, unit: "credits" }], [{ ...window, durationMinutes: 0 }],
      [{ ...base, remaining: -1, unit: "credits" }], [{ ...window, updatedAt: -1 }],
      [{ ...window, updatedAt: undefined }], [{ ...window, source: undefined }],
      [{ ...window, resetsAt: 1.1 }], [{ ...window, resetsAt: Number.MAX_SAFE_INTEGER + 1 }],
    ];
    for (const windows of invalid) {
      const value = { ...runtime, quota: { windows } };
      expect(() => decodeEntity(value)).toThrow(TypeError);
      expect(() => response(value)).toThrow(TypeError);
      expect(() => response({ type: "ListRuntimesResult", runtimes: [value] })).toThrow(TypeError);
      expect(() => decodeMessage({ type: "RuntimeUpdated", runtime: value })).toThrow(TypeError);
    }
    for (const change of [{ quotaReport: false }, { refreshQuota: false }]) {
      expect(() => decodeEntity({ ...runtime, capabilities: { ...runtime.capabilities, ...change } })).toThrow(TypeError);
    }
    const future = { ...window, id: "new", source: "future" };
    expect(decodeEntity({ ...runtime, quota: { windows: [window, future] } })).toHaveProperty("quota.windows", [window]);
  });

  it("手动方式只传展示说明，执行命令的输入不接收程序、参数或脚本", () => {
    const info = { type: "RuntimeUpdateInfo", runtimeId: "r", currentVersion: "1", latestVersion: "2" };
    const manual = { ...info, canUpdate: false, method: "manual", instructions: "使用安装器更新" };
    expect(response(manual)).toMatchObject({ result: manual });
    for (const change of [
      { canUpdate: true }, { instructions: undefined }, { method: "native", latestVersion: "1", canUpdate: true },
    ]) expect(() => response({ ...manual, ...change })).toThrow(TypeError);
    const update = { type: "UpdateRuntime", runtimeId: "r" };
    expect(decodeCommand({ ...update, command: "custom", args: ["test"] })).toStrictEqual(update);
    for (const type of ["RefreshRuntime", "RefreshQuota", "CheckRuntimeUpdate", "UpdateRuntime"]) {
      expect(() => decodeCommand({ type })).toThrow(TypeError);
    }
  });
});

describe("会话、分叉与轮次边界", () => {
  it("无项目创建省略 projectId，委派默认与交接后仍在同一个临时工作区", () => {
    const frames = exchange("scratch");
    const [create, created, , projects, send, , delegate, delegated] = frames;
    expect(create).not.toHaveProperty("command.projectId");
    expect(create).toMatchObject({ command: { delegationTools: false } });
    expect(delegate).not.toHaveProperty("command.projectId");
    if (created.type !== "Response" || created.result.type !== "Session") throw new Error("缺少会话");
    const { projectId } = created.result;
    expect(projects).toMatchObject({ result: { projects: [{ id: projectId, kind: "scratch" }] } });
    expect(delegated).toMatchObject({ result: { projectId } });
    expect(frames.at(-1)).toMatchObject({ result: { sessions: [
      { id: "s-next", projectId, runtimeId: "r1" }, { id: created.result.id, projectId, runtimeId: "r2" },
    ] } });
    const failure = log<Message>("exchanges/runtime").at(-1)!;
    if (failure.type !== "Error" || failure.error.type !== "CommandError") throw new Error("缺少更新原文");
    expect(send).toMatchObject({ command: { text: expect.stringContaining(failure.error.message) } });
    expect(() => decodeCommand({ type: "CreateSession", projectId: "", runtimeId: "r" })).toThrow(TypeError);
    expect(() => decodeEntity({ ...created.result, projectId: undefined })).toThrow(TypeError);
    expect(() => decodeEntity({ ...created.result, canDelegate: undefined })).toThrow(TypeError);
  });

  it("原生分叉换线程，回放只读截止点的主线，来源链接随快照恢复", () => {
    const events = log<SessionEvent>("handoff");
    const frames = exchange("fork");
    const sessions = frames.flatMap(f => f.type === "Response" && f.result.type === "Session" ? [f.result] : []);
    const snapshots = frames.flatMap(f => f.type === "Response" && f.result.type === "Snapshot" ? [f.result] : []);
    expect(sessions.map(s => s.forkedFrom?.method)).toEqual(["native", "replay"]);
    expect(sessions[0].forkedFrom?.cache).toEqual({ lastRequestAt: 1790000000000, cacheTtlSeconds: 300 });
    for (const [index, session] of sessions.entries()) {
      const link = session.forkedFrom!;
      expect(session).not.toHaveProperty("delegatedFrom");
      expect(link.sessionId).toBe(events[0].sessionId);
      expect(events[link.throughSeq - 1]).toMatchObject(link.at.kind === "turn"
        ? { type: "TurnEnded", turnId: link.at.id } : { item: { id: link.at.id } });
      expect(snapshots[index].entities[0]).toStrictEqual(session);
      const run = snapshots[index].entities[1];
      if (run.type !== "Run") throw new Error("缺少新 Run");
      expect(events.some(e => e.type === "RunStarted" && e.run.nativeSessionId === run.nativeSessionId)).toBe(false);
    }
    const branch = sessions[1];
    const prefix = events.slice(0, branch.forkedFrom!.throughSeq).flatMap(e =>
      "item" in e && (e.item.type === "userMessage" || e.item.type === "agentMessage")
        ? [{ itemId: e.item.id, role: e.item.type === "userMessage" ? "user" : "assistant", text: e.item.text }] : []);
    expect(frames).toContainEqual({ type: "Response", requestId: "read",
      result: { type: "HistoryPage", sessionId: branch.id, messages: prefix } });
  });

  it("拒绝自指、混用委派或原生父链、虚报原生回放量和超预算", () => {
    const session: Session = {
      type: "Session", id: "s", runtimeId: "r", projectId: "p", config: {}, kind: "main", readOnly: false, canDelegate: false,
    };
    const at = { kind: "item", id: "m" };
    const link = { sessionId: "source", at, throughSeq: 2, method: "native", replayedTokens: 0 };
    for (const change of [
      { sessionId: "s" }, { at: { kind: "item", id: "" } }, { throughSeq: 0 }, { replayedTokens: 1 },
      { cache: { lastRequestAt: 1, cacheTtlSeconds: 0 } }, { method: "replay", replayBudgetTokens: 1, cache: { lastRequestAt: 1 } },
      { replayBudgetTokens: 1 }, { method: "replay" }, { method: "replay", replayedTokens: 2, replayBudgetTokens: 1 },
    ]) expect(() => response({ ...session, forkedFrom: { ...link, ...change } })).toThrow(TypeError);
    for (const fields of [
      { delegatedFrom: { sessionId: "p", delegationId: "d" } },
      { kind: "subagent", readOnly: true, parentSessionId: "p", parentItemId: "card" },
    ]) expect(() => decodeEntity({ ...session, ...fields, forkedFrom: link })).toThrow(TypeError);
    const command = { type: "ForkSession", sessionId: "s", at };
    expect(() => decodeCommand({ ...command, replayBudgetTokens: 0 })).toThrow(TypeError);
    expect(decodeCommand({ ...command, at: { kind: "future", id: "m" } })).toBeUndefined();
  });

  it("原生重试只产生提示，最终失败分类与恢复时间进入事件和快照", () => {
    const events = log<SessionEvent>("quota-error");
    expect(events.filter(e => e.type === "TurnEnded")).toHaveLength(1);
    expect(events[4]).toMatchObject({ type: "ItemAdded", item: { type: "notice", turnId: "turn-s-quota" } });
    const end = events[6], start = events[2];
    if (end.type !== "TurnEnded" || start.type !== "TurnStarted") throw new Error("缺少轮次");
    for (const kind of ["quota_exhausted", "rate_limited", "authentication_failed", "model_not_found", "overloaded", "transport", "other"]) {
      const error = { kind, retryAt: 1800604800000 };
      const turn = { ...start.turn, status: "failed", error };
      expect(decodeEvent({ ...end, error })).toStrictEqual({ ...end, error });
      expect(response({ type: "Snapshot", sessionId: end.sessionId, cursor: end.seq, items: [], entities: [turn] }))
        .toMatchObject({ result: { entities: [turn] } });
      expect(() => decodeEntity({ ...turn, status: "running" })).toThrow(TypeError);
    }
    expect(decodeEvent({ ...end, error: { kind: "future" } })).toMatchObject({ type: "unknown-event", seq: end.seq });
    expect(() => decodeEvent({ ...end, status: "cancelled" })).toThrow(TypeError);
    expect(() => decodeEvent({ ...end, error: { kind: "transport", retryAt: -1 } })).toThrow(TypeError);
  });
});

const interactions = log<SessionEvent>("elicitation").flatMap(event =>
  "item" in event && (event.item.type === "approval" || event.item.type === "question") ? [event.item] : []);
const [pending, automatic, persistent, confirmed] = interactions.filter((item): item is ApprovalItem => item.type === "approval");
const [form, submitted, url] = interactions.filter((item): item is QuestionItem => item.type === "question");
const answer = submitted.answer!;
const command: AnswerQuestion = { type: "AnswerQuestion", sessionId: "s-mcp", questionId: form.id, answer };

describe("无人值守与 MCP 请求", () => {
  it("用户可开关和查询，额外权限由无人值守批准，表单与 URL 仍由人分别提交", () => {
    const frames = exchange("settings");
    expect(frames[5]).toMatchObject({ result: { delegationToolsEnabled: false, sessionDelegationTools: true } });
    expect(frames[7]).toMatchObject({ result: { unattended: true } });
    expect(frames.at(-1)).toMatchObject({ result: { unattended: false } });
    expect(automatic).toMatchObject({ mcpServerName: "reports", decidedBy: "unattended", decision: "allowOnce" });
    const manual = frames.flatMap(f => f.type === "Request" && f.command.type === "DecideApproval" ? [f.command] : []);
    expect(canRespondToItem(persistent, manual[0])).toBe(true);
    expect(manual[0].decision).toBe(confirmed.decision);
    const answers = frames.flatMap(f => f.type === "Request" && f.command.type === "AnswerQuestion" ? [f.command] : []);
    expect(answers[0]).toStrictEqual(command);
    expect(canRespondToItem(form, answers[0])).toBe(true);
    expect(canRespondToItem(url, answers[1])).toBe(true);
    expect(canRespondToItem(url, { ...command, questionId: url.id })).toBe(false);
    expect(canRespondToItem(submitted, command)).toBe(false);
    expect(() => decodeCommand({ type: "SetUnattended", sessionId: "s" })).toThrow(TypeError);
    expect(() => decodeEvent({ type: "UnattendedChanged", sessionId: "s", seq: 2, enabled: 1 })).toThrow(TypeError);
  });

  it("只自动选本次或本会话允许，持久授权保持待定直到用户确认", () => {
    expect(unattendedDecision(["deny", "allowAlways", "allowSession", "allowOnce"])).toBe("allowOnce");
    expect(unattendedDecision(["allowAlways", "allowSession"])).toBe("allowSession");
    expect(unattendedDecision(["allowAlways"])).toBeUndefined();
    expect(unattendedDecision(["deny", "cancel"])).toBeUndefined();
    expect(persistent).toMatchObject({ status: "pending", options: ["allowAlways", "deny"] });
    expect(unattendedDecision(persistent.options)).toBeUndefined();
    expect(confirmed).toStrictEqual({ ...persistent, status: "answered", decision: "allowAlways", decidedBy: "user" });
    expect(() => decodeItem({ ...confirmed, decidedBy: "unattended" })).toThrow(TypeError);
  });

  it("不能把拒绝、过期或未决标成自动通过", () => {
    for (const change of [
      { ...pending, decidedBy: "unattended" }, { ...pending, status: "expired", decidedBy: "user" },
      { ...automatic, decision: "deny" }, { ...automatic, decision: "allowSession" },
    ]) expect(() => decodeItem(change)).toThrow(TypeError);
    const user = { ...automatic, decision: "deny", decidedBy: "user" };
    expect(decodeItem(user)).toStrictEqual(user);
    const manual = { type: "DecideApproval", approvalId: "a", sessionId: "s", decision: "allowOnce" };
    expect(decodeCommand({ ...manual, decidedBy: "unattended" })).toStrictEqual(manual);
  });

  it("保留 false、零和多选数组，按字段校验原生值，拒绝漏填、额外值、错类型和越界", () => {
    expect(decodeCommand(command)).toStrictEqual(command);
    const content = answer.mcpContent!;
    const canSubmit = (mcpContent: typeof answer.mcpContent) =>
      canRespondToItem(form, { ...command, answer: { ...answer, mcpContent } });
    expect(canSubmit({ share: false, count: 1 })).toBe(true);
    expect(canSubmit({ share: true, count: 5, title: "🦊".repeat(12) })).toBe(true);
    for (const bad of [
      { count: 0 }, { count: 1.1 }, { count: 6 }, { scale: -0.1 }, { scale: 1.1 },
      { title: "" }, { title: "🦊".repeat(13) }, { share: "true" }, { extra: 1 }, { format: "PDF" },
      { parts: ["summary", "summary"] }, { parts: [] }, { parts: ["x"] }, { parts: "data" },
    ]) expect(canSubmit({ ...content, ...bad })).toBe(false);
    expect(canSubmit(undefined)).toBe(false);
    expect(canSubmit({ count: 3 })).toBe(false);
    expect(canRespondToItem({ ...form, elicitation: undefined }, command)).toBe(false);
    expect(() => decodeItem({ ...submitted, answer: { ...answer, mcpContent: {} } })).toThrow(TypeError);
    for (const selected of [["cancel"], ["decline"]]) {
      expect(() => decodeCommand({ ...command, answer: { ...answer, selected } })).toThrow(TypeError);
      expect(canRespondToItem(form, { ...command, answer: { selected, text: "" } })).toBe(true);
    }
    expect(() => decodeCommand({ ...command, answer: { ...answer, mcpContent: { nested: {} } } })).toThrow(TypeError);
  });

  it("密文表单不保留答案，URL 只能确认，未知字段类型不能被部分提交", () => {
    const secret = { ...form, secret: true };
    expect(canRespondToItem(secret, command)).toBe(true);
    expect(() => decodeItem({ ...submitted, secret: true })).toThrow(TypeError);
    expect(decodeItem({ ...secret, status: "answered" })).not.toHaveProperty("answer");
    for (const change of [
      { allowFreeText: true }, { multiSelect: true }, { options: [{ id: "auto", label: "自动" }] },
      { elicitation: { ...url.elicitation, url: "file:///tmp/secret" } },
      { elicitation: { ...url.elicitation, url: "https://user@example.org/" } },
      { elicitation: { ...url.elicitation, url: "https://example.org:invalid/" } },
    ]) expect(() => decodeItem({ ...url, ...change })).toThrow(TypeError);
    const field = (description: object) => ({
      ...form, elicitation: { type: "form", serverName: "demo", fields: { key: { label: "Key", ...description } } },
    });
    for (const invalid of [
      { kind: "number", minimum: 1, maximum: 0 }, { kind: "boolean", minimum: 1 },
      { kind: "string", minLength: 4, maxLength: 2 }, { kind: "select" },
      { kind: "select", options: [{ id: "a", label: "A" }, { id: "a", label: "B" }] },
      { kind: "multiSelect", options: [{ id: "o", label: "O" }], minItems: 2 },
    ]) expect(() => decodeItem(field(invalid))).toThrow(TypeError);
    expect(decodeItem(field({ kind: "boolean", unknown: 2 }))).toEqual(field({ kind: "boolean" }));
    expect(decodeEvent({ type: "ItemAdded", sessionId: "s", seq: 8, item: field({ kind: "future" }) }))
      .toEqual({ type: "unknown-event", sessionId: "s", seq: 8, originalType: "ItemAdded" });
  });
});
