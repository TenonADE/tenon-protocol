import { describe, expect, it } from "vitest";
import invalid from "../../fixtures/invalid/agent-approval.json" with { type: "json" };
import injection from "../../fixtures/valid/agent-approval-tools.json" with { type: "json" };
import {
  canRespondToItem, canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, decodeMessage, negotiatePeerFeatures,
  supportsRemoteDelegation,
} from "../src/index.js";
import { exchange, log } from "./fixtures.js";

describe("直接上级审批", () => {
  it("判断中仍可答，批准后只保留上级 ID 和本次原因", () => {
    const rows = log("agent-approval");
    const approvals = rows.flatMap(e => "item" in e && e.item.type === "approval" ? [e.item] : []);
    const [pending, reviewing, answered] = approvals;
    expect(rows[0]).toMatchObject({ session: { delegatedFrom: { sessionId: "root" } } });
    expect(reviewing).toStrictEqual({ ...pending, reviewingSession: "root" });
    expect(canRespondToItem(reviewing, { type: "DecideApproval", sessionId: "s-approval", approvalId: "a1", decision: "deny" })).toBe(true);
    expect(answered).toStrictEqual({ ...pending, status: "answered", decision: "allowOnce", decidedBy: "agent",
      decidedByAgent: { sessionId: "root", reason: "Reading the test configuration is in scope." } });
    expect(decodeItem({ ...answered, decidedBy: "plugin" })).toBeUndefined();
    expect(decodeItem({ ...pending, reviewingPlugin: "x", decidedByPlugin: {} })).toStrictEqual(pending);
  });

  it.each(invalid)("拒绝无效的审批状态、选项、来源或原因 %#", item => {
    expect(() => decodeItem(item)).toThrow(TypeError);
  });

  it.each(["agent-settings", "agent-tools", "agent-peer"])("%s 按连接区分命令和权限", name => {
    const expected = new Map<string, string>();
    for (const frame of exchange(name)) {
      if (frame.type === "Request") {
        const cmd = frame.command;
        expect(decodeCommand(cmd)).toStrictEqual(cmd);
        expected.set(frame.requestId, commandResultTypes[cmd.type]);
        expect(canUsePeerCommand("read-only", cmd)).toBe(cmd.type === "WatchRemoteDelegation");
        expect(canUsePeerCommand("collaborate", cmd)).toBe(name === "agent-peer");
        expect(canUsePeerCommand("full", cmd)).toBe(name === "agent-peer");
      }
      if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
    }
  });

  it("两项设置整体读写，按英文紧凑定义逐项估算增量", () => {
    const frames = exchange("agent-settings");
    expect(frames[3]).toMatchObject({ result: { sessions: false, superAgent: true } });
    expect(() => decodeCommand({ type: "SetAgentApproval", sessions: true })).toThrow(TypeError);
    expect(() => decodeMessage({ type: "Response", requestId: "get", result: { type: "AgentApproval", superAgent: true } })).toThrow(TypeError);
    const estimate = (s: string) => Math.ceil([...s].length / 4);
    const extra = injection.tools.map(t => ({ source: "tenon", kind: "mcpTool", name: t.name, estimatedTokens: estimate(JSON.stringify(t)) }));
    extra.push({ source: "tenon", name: "agentApproval", kind: "prompt", estimatedTokens: estimate(injection.prompt) });
    const [before, after] = frames.flatMap(f => f.type === "Response" && f.result.type === "SessionInjections" ? [f.result] : []);
    expect(after.items).toStrictEqual([...before.items, ...extra]);
    expect(after.totalEstimatedTokens - before.totalEstimatedTokens).toBe(159);
  });

  it.each(["DecideAgentApproval", "DecideRemoteApproval"])("%s 只允许一次或交人，身份不能由参数指定", type => {
    const key = { parentSessionId: "root", delegationId: "d" };
    const cmd = { type, approvalId: "a", ...(type === "DecideRemoteApproval" && { key }) };
    const allow = { ...cmd, decision: "allowOnce" };
    for (const reason of [undefined, "", "  "]) expect(() => decodeCommand({ ...allow, reason })).toThrow(TypeError);
    for (const decision of ["allowSession", "allowAlways", "deny", "cancel", "pass"]) {
      expect(decodeCommand({ ...cmd, decision, reason: "x" })).toBeUndefined();
    }
    const escalate = { ...cmd, decision: "escalate", reason: "Requires credentials." };
    expect(decodeCommand({ ...escalate, sessionId: "fake", runId: "fake", sourcePeerId: "fake" })).toStrictEqual(escalate);
    if (type === "DecideRemoteApproval") expect(() => decodeCommand({ ...escalate, key: undefined })).toThrow(TypeError);
  });

  it("跨机审批独立协商，转交人后保留待答引用并撤销判断资格", () => {
    const frames = exchange("agent-peer");
    const [a, b] = frames;
    if (a.type !== "Hello" || b.type !== "Welcome") throw new Error("缺少握手");
    expect(negotiatePeerFeatures(a.features, b.features).agentApproval).toBe(true);
    const old = negotiatePeerFeatures(a.features, { ...b.features, agentApproval: undefined });
    expect(old.agentApproval).toBe(false);
    expect(supportsRemoteDelegation(old)).toBe(true);
    const last = frames.at(-1);
    if (last?.type !== "PeerStreamData" || last.event.type !== "RemoteDelegationChanged") throw new Error("缺少待答引用");
    const [ref] = last.event.pending!;
    expect(ref.itemId).toBe("a2");
    expect(ref.agentReviewable).toBeUndefined();
    for (const invalid of [{ kind: "question" }, { sessionId: "grandchild" }]) {
      const pending = [{ ...ref, ...invalid, agentReviewable: true }];
      expect(() => decodeMessage({ ...last, event: { ...last.event, pending } })).toThrow(TypeError);
    }
  });
});
