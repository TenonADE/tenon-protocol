import { describe, expect, it } from "vitest";
import { exchange, log } from "./fixtures.js";
import messages from "../../fixtures/valid/messages.json" with { type: "json" };
import {
  applyItemDelta, canTransitionDelegation, decodeCommand, decodeEntity, decodeEvent, decodeItem, decodeMessage,
  delegationPathError, delegationToolsEnabled, PROTOCOL_VERSIONS, resolveDelegate, sessionConfigError,
} from "../src/index.js";
import type {
  Delegate, DelegationItem, DelegationTree, Message, Runtime, Session, SessionEvent,
} from "../src/index.js";

function cards(events: SessionEvent[]): DelegationItem[] {
  return events.flatMap(event => "item" in event && event.item.type === "delegation" ? [event.item] : []);
}

const parent = log<SessionEvent>("delegation-parent");
const child = log<SessionEvent>("delegation-child");
const completed = cards(parent).at(-1)!;
const response = (result: unknown) => decodeMessage({ type: "Response", requestId: "r", result });

describe("从委派到多轮回执", () => {
  it("重发沿用委派 ID，默认同项目、auto、轮后通知，子会话可直接续聊", () => {
    const [start, queued, retry, running, follow] = exchange("delegate");
    if (start.type !== "Request" || start.command.type !== "Delegate" || parent[0].type !== "SessionCreated") {
      throw new Error("缺少委派入口");
    }
    const { command } = start;
    expect(retry).toMatchObject({ command });
    expect(queued).toMatchObject({ result: cards(parent)[0].delegation });
    expect(running).toMatchObject({ result: cards(parent)[2].delegation });
    const resolved = resolveDelegate(command, parent[0].session);
    expect(resolved).toMatchObject({
      projectId: "p1", notification: "after_turn", config: { permissionMode: "auto" }, canDelegate: false, unattended: true,
    });
    expect(completed.delegation.canDelegate).toBe(command.canDelegate);
    expect(child[0]).toMatchObject({ session: {
      id: completed.delegation.childSessionId, projectId: resolved.projectId, runtimeId: command.targetRuntimeId,
      kind: "main", readOnly: false, config: resolved.config, title: command.task.split("\n")[0],
      canDelegate: resolved.canDelegate, unattended: resolved.unattended,
      delegatedFrom: { sessionId: command.sessionId, delegationId: command.delegationId },
    } });
    expect(child[2]).toMatchObject({ turn: { text: command.task } });
    expect(follow).toMatchObject({ command: { type: "SendTurn", sessionId: child[0].sessionId } });
  });

  it("不支持 auto 时缺省走原生默认档，显式指定仍校验，保留委派与回执的实际档位", () => {
    const runtime = messages.find(m => m.result?.type === "ListRuntimesResult")!.result!.runtimes![0] as Runtime;
    const session = {
      type: "Session", id: "s", projectId: "p", runtimeId: "r", kind: "main", readOnly: false, canDelegate: true, config: {},
    } as const;
    const command: Delegate = {
      type: "Delegate", sessionId: "s", targetRuntimeId: runtime.id, delegationId: "d", task: "核对", canDelegate: true,
    };
    expect(resolveDelegate({ ...command, config: { modelId: "demo" } }, session, runtime).config)
      .toEqual({ modelId: "demo" });
    const resolved = resolveDelegate({ ...command, config: { modelId: "demo", permissionMode: "auto" } }, session, runtime);
    expect(resolved.config).toEqual({ modelId: "demo", permissionMode: "auto" });
    expect(sessionConfigError(runtime, resolved.config)).toEqual({
      type: "UnsupportedCapability", runtimeId: runtime.id, capability: "permissionModes", permissionMode: "auto",
    });
    const explicit = { ...command, projectId: "p2", notification: "none", config: { permissionMode: "approval-required" } } as const;
    expect(resolveDelegate(explicit, session)).toEqual({ ...explicit, unattended: false });
    expect(() => resolveDelegate(command, { ...session, id: "other" })).toThrow(TypeError);
    const card = { ...completed, delegation: { ...completed.delegation, permissionMode: "approval-required" },
      receipt: { ...completed.receipt, permissionMode: "runtime-default" } };
    expect(decodeItem(card)).toEqual(card);
    expect(decodeEntity({ ...runtime, capabilities: { ...runtime.capabilities, defaultPermissionMode: "approval-required" } }))
      .toMatchObject({ capabilities: { defaultPermissionMode: "approval-required" } });
  });

  it("本机 MCP 绑定会话和 Run，单次回读能确定订阅水位", () => {
    const hello = { type: "Hello", versions: PROTOCOL_VERSIONS, mcp: { sessionId: "s", runId: "r" } };
    expect(decodeMessage(hello)).toEqual(hello);
    expect(() => decodeMessage({ ...hello, mcp: { runId: "r" } })).toThrow(TypeError);
    expect(response({ type: "Subscribed", streamId: "a", highWater: 51 })).toMatchObject({ result: { highWater: 51 } });
  });

  it("一张卡片按轮递增 revision，回执逐字保留终稿，等上级轮次结束再唤醒", () => {
    const updates = cards(parent);
    expect(new Set(updates.map(item => item.id)).size).toBe(1);
    expect(updates.map(item => item.delegation.revision)).toEqual([0, 0, 0, 1, 1, 1, 2, 2]);
    for (const [index, item] of updates.entries()) {
      expect(item.delegation.permissionMode).toBe("auto");
      if (item.receipt) expect(item.receipt.permissionMode).toBe("auto");
      if (index) expect(canTransitionDelegation(updates[index - 1].delegation.state, item.delegation.state)).toBe(true);
    }
    const reports = updates.filter(item => item.delegation.state === "reported");
    const replies = child.flatMap(event => "item" in event && event.item.type === "agentMessage" ? [event.item] : []);
    expect(reports.map(item => item.receipt)).toEqual(replies.map(({ turnId, status, text }, index) =>
      ({ turnId, status, text, revision: index + 1, permissionMode: "auto" })));
    const delivered = updates.filter(item => item.delegation.state === "completed");
    expect(delivered.map(item => item.receipt?.deliveredToTurnId)).toEqual(["p2", "p3"]);
    expect(parent[9]).toMatchObject({ type: "TurnEnded", turnId: "p1" });
    expect(parent[10]).toMatchObject({ type: "TurnStarted", turn: { id: "p2" } });
    expect(updates[5].receipt).toEqual(delivered[0].receipt);
  });

  it("插入通知在上级原轮次内送达", () => {
    const events = log<SessionEvent>("delegation-steer");
    const turns = events.filter(event => event.type === "TurnStarted");
    expect(turns).toHaveLength(1);
    const last = cards(events).at(-1)!;
    expect(last).toMatchObject({
      notification: "steer", status: "completed", receipt: { deliveredToTurnId: turns[0].turn.id },
    });
    expect(events.findIndex(event => "item" in event && event.item === last))
      .toBeLessThan(events.findIndex(event => event.type === "TurnEnded"));
  });
});

describe("委派树与取消", () => {
  it("逐层检查发起授权，最多五层，禁止派回自己或任意祖先", () => {
    const path = ["root", "one", "two", "three", "four", "five"];
    for (let depth = 1; depth <= 5; depth++) {
      const parents = path.slice(0, depth);
      expect(delegationPathError(parents, true)).toBeUndefined();
      expect(delegationPathError(parents, true, path[depth])).toBeUndefined();
      expect(delegationPathError(parents, false)).toMatchObject({ code: "DelegationNotAllowed" });
      for (const id of parents) expect(delegationPathError(parents, true, id)).toMatchObject({ code: "DelegationCycle" });
    }
    expect(delegationPathError(path, true)).toMatchObject({ code: "DelegationDepthExceeded" });
    expect(delegationPathError(["root", "one", "root"], true)).toMatchObject({ code: "DelegationCycle" });
    expect(() => delegationPathError([], true)).toThrow(RangeError);
  });

  it("树和单条记录的硬上限一致，不能从未授权节点继续派发", () => {
    const [, result, , failure] = exchange("depth");
    if (result.type !== "Response" || result.result.type !== "DelegationTree") throw new Error("缺少五层委派树");
    const tree = result.result;
    const { delegations } = tree;
    const path = [tree.rootSessionId, ...delegations.map(d => d.childSessionId!)];
    expect(failure).toMatchObject({ error: delegationPathError(path, true) });
    expect(() => decodeEntity({ ...delegations[4], depth: 6 })).toThrow(TypeError);
    delegations[2].canDelegate = false;
    expect(() => response(tree)).toThrow(TypeError);
  });

  it("根会话取消后两层依次收尾，不上送孙级正文，none 不回执", () => {
    const frames = exchange("tree-cancel");
    const trees = frames.flatMap(f => f.type === "Response" && f.result.type === "DelegationTree" ? [f.result] : []);
    expect(trees[0].delegations).toMatchObject([
      { depth: 1, parentSessionId: "root", childSessionId: "build-session", state: "running", revision: 0 },
      { depth: 2, parentSessionId: "build-session", childSessionId: "test-session", state: "running", revision: 0 },
    ]);
    expect(frames.find(f => f.type === "Error")).toMatchObject({
      requestId: "deep", error: delegationPathError(["root", "build-session", "test-session"], false),
    });
    const stop = frames.findIndex(f => f.type === "Request" && f.command.type === "CancelSession");
    expect(stop).toBeGreaterThan(0);
    const events = frames.slice(stop).flatMap(f => f.type === "StreamData" ? [f.event] : []);
    expect(events.filter(event => event.type === "TurnEnded").map(event => event.sessionId))
      .toEqual(["test-session", "build-session", "root"]);
    const [lower, upper] = cards(events);
    expect(lower.notification).toBe("none");
    expect(lower.receipt).toBeUndefined();
    expect(upper.receipt).toEqual({ turnId: "turn-build-session", revision: 1, status: "cancelled", text: "", reason: "上级会话已取消。" });
    expect(trees[1].delegations).toEqual([upper.delegation, lower.delegation]);
    expect(trees[1].delegations).toMatchObject([{ state: "cancelled", revision: 1 }, { state: "cancelled", revision: 1 }]);
  });

  it("树不依赖节点顺序，拒绝孤儿、重复委派、重复子会话、回环和越级", () => {
    const [one, two] = log<Message>("exchanges/tree-cancel").flatMap(f =>
      f.type === "Response" && f.result.type === "DelegationTree" ? f.result.delegations : []);
    const tree: DelegationTree = {
      type: "DelegationTree", rootSessionId: "root", rootRuntimeId: "r1", rootDeviceId: "dev1", delegations: [two, one],
    };
    expect(response(tree)).toMatchObject({ result: tree });
    expect(response({ ...tree, delegations: [two, { ...one, state: "future" }] }))
      .toMatchObject({ result: { ...tree, delegations: [two] } });
    for (const delegations of [
      [two, { ...one, childSessionId: "unrelated", state: "future" }],
      [two], [one, { ...one, childSessionId: "other" }], [one, { ...one, id: "other" }],
      [one, { ...two, childSessionId: "root" }], [one, { ...two, depth: 3 }], [one, { ...two, rootSessionId: "other" }],
    ]) expect(() => response({ ...tree, delegations })).toThrow(TypeError);
  });
});

describe("委派数据校验", () => {
  it("会话链接只能指向另一会话，原生只读子会话不能冒充委派", () => {
    const session: Session = {
      type: "Session", id: "s", kind: "main", readOnly: false, canDelegate: false, projectId: "p", runtimeId: "r", config: {},
      delegatedFrom: { sessionId: "parent", delegationId: "d", deviceId: "dev2" },
    };
    expect(decodeEntity(session)).toEqual(session);
    for (const invalid of [
      { ...session, id: "parent" }, { ...session, delegatedFrom: { sessionId: "parent" } },
      { ...session, kind: "subagent", readOnly: true, parentSessionId: "parent", parentItemId: "i" },
    ]) {
      expect(() => decodeEntity(invalid)).toThrow(TypeError);
      expect(() => response({ type: "ListSessionsResult", sessions: [invalid] })).toThrow(TypeError);
    }
  });

  it("委派需要幂等键、目标 Runtime 和任务，配置与创建会话共用规则", () => {
    const command = { type: "Delegate", sessionId: "p", delegationId: "d", targetRuntimeId: "r", task: "检查", canDelegate: false };
    expect(decodeCommand(command)).toStrictEqual(command);
    expect(decodeCommand({ ...command, unattended: true, maxDepth: 9, targetSessionId: "root" })).toStrictEqual(command);
    expect(decodeCommand({ type: "SendTurn", sessionId: "p", text: "hi", config: { canDelegate: true, unattended: true } }))
      .toStrictEqual({ type: "SendTurn", sessionId: "p", text: "hi", config: {} });
    for (const fields of [
      { delegationId: "" }, { targetRuntimeId: "" }, { task: "" }, { config: { options: {} } }, { notification: true },
    ]) expect(() => decodeCommand({ ...command, ...fields })).toThrow(TypeError);
    expect(decodeCommand({ ...command, notification: "future" })).toBeUndefined();
  });

  it("条目、事件和快照都检查回执、状态、会话归属与委派唯一性", () => {
    const { delegation, receipt } = completed;
    const snapshot = { type: "Snapshot", sessionId: delegation.parentSessionId, cursor: 21, entities: [], items: [completed] };
    const event = { type: "ItemUpdated", seq: 18, sessionId: snapshot.sessionId, item: completed };
    for (const change of [
      { receipt: undefined }, { receipt: { ...receipt, revision: 1 } }, { receipt: { ...receipt, status: "failed" } },
      { receipt: { ...receipt, deliveredToTurnId: completed.turnId } },
      { receipt: { ...receipt, text: undefined } }, { notification: "none" }, { status: "running" },
      { delegation: { ...delegation, revision: 0 } }, { delegation: { ...delegation, childSessionId: undefined } },
    ]) {
      const item = { ...completed, ...change };
      expect(() => decodeItem(item)).toThrow(TypeError);
      expect(() => decodeEvent({ ...event, item })).toThrow(TypeError);
      expect(() => response({ ...snapshot, items: [item] })).toThrow(TypeError);
    }
    expect(() => decodeEvent({ ...event, sessionId: "unrelated" })).toThrow(TypeError);
    expect(() => response({ ...snapshot, sessionId: "unrelated" })).toThrow(TypeError);
    expect(() => response({ ...snapshot, items: [completed, { ...completed, id: "duplicate" }] })).toThrow(TypeError);
    const item = { ...completed, delegation: { ...delegation, state: "future" } };
    expect(decodeEvent({ ...event, item })).toEqual({
      type: "unknown-event", originalType: event.type, sessionId: event.sessionId, seq: event.seq,
    });
  });

  it("超过单帧的回执分段拼接，结束后禁止再追加或篡改轮次状态", () => {
    const chunk = "委派回复。\n".repeat(24000);
    const partial: DelegationItem = { ...completed, receipt: { ...completed.receipt!, text: chunk, partial: true } };
    const event = {
      type: "ItemDelta", sessionId: partial.delegation.parentSessionId, seq: 19,
      itemId: partial.id, field: "result", delta: chunk,
    } as const;
    expect(Buffer.byteLength(chunk.repeat(3))).toBeGreaterThan(1024 * 1024);
    expect(decodeItem(partial)).toEqual(partial);
    expect(() => applyItemDelta(partial, { ...event, sessionId: "other" })).toThrow(TypeError);
    expect(() => applyItemDelta(partial, { ...event, endStatus: "failed" })).toThrow(TypeError);
    const second = applyItemDelta(partial, event);
    const last = { ...event, seq: 20, endStatus: "completed" } as const;
    const frame = { type: "StreamData", streamId: "parent", event: last };
    expect(Buffer.byteLength(JSON.stringify(frame))).toBeLessThan(1024 * 1024);
    expect(decodeMessage(frame)).toEqual(frame);
    const full = applyItemDelta(second, last);
    expect(full).toStrictEqual({ ...completed, receipt: { ...completed.receipt!, text: chunk.repeat(3) } });
    expect(() => applyItemDelta(full, event)).toThrow(TypeError);
  });

  it("区分未受理、结果不明和已产生回执的委派", () => {
    const { delegation } = completed;
    const initial = { ...delegation, revision: 0 };
    const unknown = { ...initial, state: "unknown" };
    expect(decodeEntity(unknown)).toEqual(unknown);
    for (const change of [
      { depth: 0 }, { depth: 6 }, { depth: 2 }, { state: "queued" }, { state: "reported" }, { state: "completed" },
      { state: "accepted", revision: 1 }, { state: "running", childSessionId: undefined },
      { state: "unknown", revision: 1, childSessionId: undefined },
    ]) expect(() => decodeEntity({ ...initial, ...change })).toThrow(TypeError);
  });
});

describe("交接与注入量", () => {
  it("注入默认随授权，用户的全局和单会话开关都不能提权", () => {
    const session = { canDelegate: true, readOnly: false };
    expect(delegationToolsEnabled(session)).toBe(true);
    expect(delegationToolsEnabled(session, false, true)).toBe(false);
    expect(delegationToolsEnabled(session, true, false)).toBe(false);
    expect(delegationToolsEnabled({ ...session, canDelegate: false }, true, true)).toBe(false);
    expect(delegationToolsEnabled({ ...session, readOnly: true })).toBe(false);
  });

  it("原生续接沿用线程，回放创建新线程，省略的主线可用游标回读", () => {
    const events = log<SessionEvent>("handoff");
    const runs = events.flatMap(e => e.type === "RunStarted" ? [e.run] : []);
    const moves = events.flatMap(e => "item" in e && e.item.type === "handoff" ? [e.item] : []);
    expect(runs[1].nativeSessionId).toBe(runs[0].nativeSessionId);
    expect(runs[2].nativeSessionId).not.toBe(runs[1].nativeSessionId);
    expect(moves).toMatchObject([
      { fromRuntimeId: runs[0].runtimeId, toRuntimeId: runs[1].runtimeId, method: "native", replayedTokens: 0 },
      { fromRuntimeId: runs[1].runtimeId, toRuntimeId: runs[2].runtimeId, method: "replay", replayBudgetTokens: 16, replayedTokens: 12 },
    ]);
    const frames = exchange("handoff");
    const pages = frames.flatMap(f => f.type === "Response" && f.result.type === "HistoryPage" ? [f.result] : []);
    expect(frames.at(-2)).toMatchObject({ command: { type: "ReadHistory", cursor: pages[0].nextCursor } });
    expect(pages[1].nextCursor).toBeUndefined();
    for (const message of pages.flatMap(page => page.messages)) {
      expect(events).toContainEqual(expect.objectContaining({
        item: expect.objectContaining({ id: message.itemId, text: message.text }),
      }));
    }
  });

  it("拒绝无效交接、原生续接虚报回放量和超预算回放", () => {
    const command = { type: "Handoff", sessionId: "s", toRuntimeId: "r2" };
    const item = { type: "handoff", id: "i", status: "completed", fromRuntimeId: "r1", toRuntimeId: "r2", method: "native", replayedTokens: 0 };
    for (const replayBudgetTokens of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => decodeCommand({ ...command, replayBudgetTokens })).toThrow(TypeError);
    }
    for (const fields of [
      { toRuntimeId: "r1" }, { replayedTokens: 1 }, { replayBudgetTokens: 3 },
      { method: "replay" }, { method: "replay", replayBudgetTokens: 5, replayedTokens: 6 },
    ]) expect(() => decodeItem({ ...item, ...fields })).toThrow(TypeError);
  });

  it("按会话开关委派工具，保留插件与交接回读，按估算条目求和", () => {
    const frames = exchange("injections");
    const results = frames.flatMap(f => f.type === "Response" && f.result.type === "SessionInjections" ? [f.result] : []);
    expect(results.map(r => r.delegationToolsEnabled)).toEqual([false, true, true, false, false]);
    expect(results.map(r => r.totalEstimatedTokens)).toEqual([0, 183, 302, 119, 62]);
    expect(results[3].items.map(item => item.kind)).toEqual(["prompt", "skill"]);
    expect(results[4].items[0].name).toBe("read_history");
    for (const change of [
      { estimated: false }, { totalEstimatedTokens: 303 }, { delegationToolsEnabled: undefined },
      { globalDelegationTools: false }, { sessionDelegationTools: false },
      { items: results[2].items.map(item => ({ ...item, source: "" })) },
      { items: results[2].items.map(item => ({ ...item, estimatedTokens: -1 })) },
    ]) expect(() => response({ ...results[2], ...change })).toThrow(TypeError);
  });
});
