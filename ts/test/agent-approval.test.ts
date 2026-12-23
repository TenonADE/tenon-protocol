import { describe, expect, it } from "vitest";
import invalid from "../../fixtures/invalid/agent-approval.json" with { type: "json" };
import injection from "../../fixtures/valid/agent-approval-tools.json" with { type: "json" };
import {
  agentApprovalEnabled, canRespondToItem, canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeItem,
  decodeMessage, negotiatePeerFeatures, remoteApprovalFields, supportsRemoteDelegation, type ApprovalItem, type Message, type ToolItem,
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

  it.each(["agent-settings", "super-agent-settings", "agent-tools", "agent-peer"])("%s 按连接区分命令和权限", name => {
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
    const changes = frames.flatMap(f => f.type === "PeerStreamData" && f.event.type === "RemoteDelegationChanged"
      ? [f.event.pending!] : []);
    const [, push] = changes[0];
    expect(push.approval?.tool).toMatchObject({ kind: "execute", inputSummary: "git push origin HEAD:main" });
    expect(changes[1]).toStrictEqual([push]);
    const { agentReviewable, approval, ...locator } = push;
    expect(changes[2]).toStrictEqual([locator]);
    expect(changes[3]).toStrictEqual([]);
  });
});

describe("Super Agent 会话设置", () => {
  it("独立协商，完整事件与响应一致，恢复跟随时保留角色原文", () => {
    const frames = exchange("super-agent-settings");
    const [hello, welcome] = frames;
    if (hello.type !== "Hello" || welcome.type !== "Welcome") throw new Error("缺少握手");
    expect(negotiatePeerFeatures(hello.features, welcome.features)).toMatchObject({ superAgentSettings: true, agentApproval: false });
    expect(negotiatePeerFeatures(hello.features, { agentApproval: true }).superAgentSettings).toBe(false);
    expect(negotiatePeerFeatures({ superAgentSettings: false }, welcome.features).superAgentSettings).toBe(false);

    const sessions = frames.flatMap(f => f.type === "Response" && f.result.type === "Session" ? [f.result] : []);
    const updates = frames.flatMap(f => f.type === "StreamData" && f.event.type === "SessionUpdated" ? [f.event.session] : []);
    expect(updates).toStrictEqual(sessions);
    const roleInstructions = " 先核对范围。\n再派任务。 ";
    expect(sessions.map(s => s.superAgentSettings)).toStrictEqual([{ agentApproval: false, roleInstructions }, { roleInstructions }, undefined]);
    const [catalog] = frames.flatMap(f => f.type === "Response" && f.result.type === "SessionInjections" ? [f.result] : []);
    expect(catalog.items.at(-1)).toStrictEqual({
      source: "plugin:lead", kind: "prompt", name: "roleInstructions", estimatedTokens: Math.ceil([...roleInstructions].length / 4),
    });
  });

  it.each([true, false])("全局 superAgent 为 %s 时单独设置优先，停用后按普通会话判断", superAgent => {
    const global = { type: "AgentApproval", sessions: false, superAgent } as const;
    const session = { superAgentSettings: { agentApproval: !superAgent } };
    expect(agentApprovalEnabled({}, true, global)).toBe(superAgent);
    expect(agentApprovalEnabled({ superAgentSettings: { roleInstructions: "核对范围" } }, true, global)).toBe(superAgent);
    expect(agentApprovalEnabled(session, true, global)).toBe(!superAgent);
    expect(agentApprovalEnabled(session, true, { ...global, superAgent: !superAgent })).toBe(!superAgent);
    expect(agentApprovalEnabled(session, false, global)).toBe(global.sessions);
  });

  it("只允许专用命令修改，说明最多 4000 码点，null 只用于清除", () => {
    const base = { type: "SetSuperAgentSettings", sessionId: "root" };
    const session = { type: "Session", id: "root", projectId: "p", runtimeId: "r", kind: "main", readOnly: false, canDelegate: true, config: {} };
    const roleInstructions = "🌲".repeat(4000);
    const settings = { roleInstructions };
    expect(decodeCommand({ ...base, roleInstructions })).toStrictEqual({ ...base, roleInstructions });
    expect(decodeEntity({ ...session, superAgentSettings: { ...settings, future: true } })).toStrictEqual({ ...session, superAgentSettings: settings });
    for (const text of ["", "\t　", roleInstructions + "a", false]) {
      expect(() => decodeCommand({ ...base, roleInstructions: text })).toThrow(TypeError);
      expect(() => decodeEntity({ ...session, superAgentSettings: { roleInstructions: text } })).toThrow(TypeError);
    }
    for (const superAgentSettings of [{ agentApproval: null }, { roleInstructions: null }]) {
      expect(() => decodeEntity({ ...session, superAgentSettings })).toThrow(TypeError);
    }
    expect(() => decodeCommand({ ...base, unknown: true })).toThrow(TypeError);
    expect(() => decodeCommand({ ...base, sessionId: "", agentApproval: true })).toThrow(TypeError);
    const update = { type: "UpdateSession", sessionId: "root", pinned: true };
    expect(decodeCommand({ ...update, superAgentSettings: settings })).toStrictEqual(update);
  });
});

describe("跨机审批摘要", () => {
  const frame = log<Message>("exchanges/agent-peer").find(f => f.type === "PeerStreamData")!;
  if (frame.event.type !== "RemoteDelegationChanged") throw new Error("缺少待答引用");
  const event = frame.event;
  const [ref, , secret] = event.pending!;
  const preview = ref.approval!;
  const approval: ApprovalItem = {
    type: "approval", id: ref.itemId, turnId: ref.turnId, status: "pending", parentItemId: "read",
    prompt: preview.prompt, options: preview.options,
  };
  const tool: ToolItem = {
    type: "tool", id: "read", turnId: ref.turnId, status: "pending", kind: "read", title: "Read test configuration",
    rawInput: { path: "config.json", private: "not for transfer" }, locations: [], content: [],
  };
  const source = { secret: false, tool, inputSummary: "config.json" } as const;
  const read = (value: unknown) => decodeMessage({ ...frame, event: { ...event, pending: [value] } });

  it("只带匹配父工具的展示字段，密文不带内容，缺少判断依据时交人", () => {
    expect(remoteApprovalFields(approval, source)).toStrictEqual({ agentReviewable: true, approval: preview });
    const fields = remoteApprovalFields({ ...approval, prompt: "private" }, { secret: true });
    expect(fields).toStrictEqual({ secret: true });
    expect(secret).toStrictEqual({ deviceId: ref.deviceId, sessionId: ref.sessionId, turnId: ref.turnId,
      itemId: "protected", kind: "approval", status: "pending", ...fields });
    expect(remoteApprovalFields({ ...approval, options: ["deny"] }, source)).toStrictEqual({});
    expect(remoteApprovalFields({ ...approval, status: "expired" }, source)).toStrictEqual({});
    expect(remoteApprovalFields({ ...approval, parentItemId: "other" }, source)).toStrictEqual({});
    expect(remoteApprovalFields({ ...approval, turnId: "old" }, source)).toStrictEqual({});
    expect(remoteApprovalFields(approval, { ...source, inputSummary: "" })).toStrictEqual({});
  });

  it("分别截取 600 个 Unicode 码点，接收端拒绝超长文本", () => {
    const prompt = "读".repeat(599) + "📄";
    const inputSummary = "𠮷".repeat(600);
    const fields = remoteApprovalFields({ ...approval, prompt: prompt + "!" }, { ...source, inputSummary: inputSummary + "!" });
    expect(fields.approval).toMatchObject({ prompt, tool: { inputSummary } });
    const value = { ...ref, ...fields };
    expect(read(value)).toStrictEqual({ ...frame, event: { ...event, pending: [value] } });
    expect(() => read({ ...ref, approval: { ...preview, prompt: prompt + "!" } })).toThrow(TypeError);
    expect(() => read({ ...ref, approval: { ...preview, tool: { ...preview.tool, inputSummary: inputSummary + "!" } } })).toThrow(TypeError);
  });

  it("可判断标记和摘要必须成对，禁止密文、提问或非直接下级夹带内容", () => {
    const { agentReviewable, approval, ...locator } = ref;
    for (const change of [{ kind: "question" }, { sessionId: "grandchild" }, { secret: true },
      { approval: { ...preview, options: ["allowSession"] } }, { approval: { ...preview, tool: {} } }]) {
      expect(() => read({ ...ref, ...change })).toThrow(TypeError);
    }
    expect(() => read({ ...locator, agentReviewable })).toThrow(TypeError);
    expect(() => read({ ...locator, approval })).toThrow(TypeError);
    const extra = { ...preview, tool: { ...preview.tool, rawInput: tool.rawInput, output: "private" } };
    expect(read({ ...ref, approval: extra })).toStrictEqual({ ...frame, event: { ...event, pending: [ref] } });
  });
});
