import { describe, expect, it } from "vitest";
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeEvent, decodeItem, decodeMessage, negotiatePeerFeatures,
  type SendRemoteMessage, type Session, type SessionItem,
} from "../src/index.js";
import { decodePluginRpc } from "../src/plugin-rpc.js";
import { exchange, log } from "./fixtures.js";

const text = (length: number) => "🌲".repeat(length);

function items(name: string, sessionId: string) {
  const latest = new Map<string, SessionItem>();
  for (const event of log(name)) if ("item" in event) latest.set(event.item.id, event.item);
  const result = { type: "Snapshot", sessionId, cursor: 99, entities: [], items: [...latest.values()] };
  expect(decodeMessage({ type: "Response", requestId: "r", result })).toBeDefined();
  return [...latest.values()];
}

describe("话题", () => {
  it.each(["topics", "topic-tools", "remote-message"])("%s 的结果类型与命令对应", name => {
    const expected = new Map<string, string>();
    for (const frame of exchange(name)) {
      if (frame.type === "Request") expected.set(frame.requestId, commandResultTypes[frame.command.type]);
      if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
    }
  });

  it.each(["topics", "remoteMessages"] as const)("%s 独立协商，旧端缺省为不支持", name => {
    const feature = { [name]: true };
    const both = negotiatePeerFeatures(feature, feature);
    expect(both[name]).toBe(true);
    expect(Object.values(both).filter(Boolean)).toHaveLength(1);
    expect(negotiatePeerFeatures(feature, {})[name]).toBe(false);
    expect(negotiatePeerFeatures(undefined, feature)[name]).toBe(false);
  });

  it("重复开始同一项只得到一个话题，话题不能委派，分出时保留来源消息", () => {
    const sessions = new Map(exchange("topics").flatMap((f): [string, Session][] =>
      f.type === "Response" && f.result.type === "Session" ? [[f.requestId, f.result]] : []));
    expect(sessions.get("again")).toStrictEqual(sessions.get("start"));
    const lead = sessions.get("lead")!;
    expect(lead).not.toHaveProperty("topicOf");
    for (const id of ["blank", "from", "start", "next", "higher"]) {
      expect(sessions.get(id)).toMatchObject({ topicOf: lead.id, canDelegate: false, projectId: lead.projectId });
      expect(sessions.get(id)!.plugins?.some(p => p.pluginId === "super-agent")).toBe(false);
    }
    expect(sessions.get("from")!.forkedFrom).toMatchObject({ sessionId: lead.id, at: { kind: "item", id: "m1" } });
    const topic = sessions.get("blank");
    for (const change of [{ delegatedFrom: { sessionId: "lead", delegationId: "d" } }, { topicOf: "" },
      { kind: "subagent", readOnly: true, parentSessionId: "lead", parentItemId: "i" }]) {
      expect(() => decodeEntity({ ...topic, ...change })).toThrow(TypeError);
    }
  });

  it("从消息开的话题不用原生分叉，第一个条目是带过来的内容", () => {
    const frames = exchange("topics");
    const session = frames.flatMap(f => f.type === "Response" && f.requestId === "from" && f.result.type === "Session" ? [f.result] : [])[0];
    const link = session.forkedFrom!;
    expect(log("topic-main")[link.throughSeq - 1]).toMatchObject({ item: { id: link.at.id } });
    const events = frames.flatMap(f => f.type === "StreamData" ? [f.event] : []);
    expect(events.map(e => e.seq)).toEqual(events.map((_, index) => index + 1));
    expect(events[0]).toMatchObject({ type: "SessionCreated", session });
    const first = events.flatMap(e => e.type === "ItemAdded" ? [e.item] : [])[0];
    if (first.type !== "contextRefresh") throw new Error("第一个条目不是 contextRefresh");
    expect(first.trigger).toBe("manual");
    expect(link).toMatchObject({ method: "replay", replayBudgetTokens: 16_000, replayedTokens: first.estimatedTokens });
  });

  it("只有开始提议时权限不能高于主对话", () => {
    const frames = exchange("topics");
    const outcome = (id: string) => frames.find(f => (f.type === "Response" || f.type === "Error") && f.requestId === id);
    expect(outcome("higher")).toMatchObject({ result: { topicOf: "lead", config: { permissionMode: "full-access" } } });
    expect(outcome("higher-proposal")).toMatchObject({ error: { code: "PermissionDenied" } });
  });

  it("插件范围可以标为只读，缺省时保持原样", () => {
    const scope = { projectId: "home", projectIds: ["desktop"], coordinator: true };
    const call = (value: object) => ({ jsonrpc: "2.0", id: 1, method: "tool.call",
      params: { sessionId: "lead", projectRoot: "/tenon/agents/lead", name: "task", arguments: { op: "list" }, scope: value } });
    for (const value of [scope, { ...scope, readOnly: true }]) expect(decodePluginRpc(call(value))).toStrictEqual(call(value));
    expect(() => decodePluginRpc(call({ ...scope, readOnly: "true" }))).toThrow();
  });

  it("交回在两边各有一条，按版次配对，只有主对话带送达状态", () => {
    const main = items("topic-main", "lead"), topic = items("topic-session", "t-login");
    const results = (all: SessionItem[]) => all.filter(item => item.type === "topicResult");
    const content = ({ id: _id, turnId: _turn, deliveredToTurnId: _delivered, ...rest }: ReturnType<typeof results>[number]) => rest;
    expect(results(main).map(content)).toStrictEqual(results(topic).map(content));
    expect(results(topic).map(item => item.revision)).toEqual([1, 2]);
    expect(results(main).every(item => item.deliveredToTurnId && !item.turnId)).toBe(true);
    const proposal = main.find(item => item.type === "topicProposal")!;
    expect(proposal.topics.map(t => t.topicSessionId)).toEqual(["t-login", undefined]);
    const first = topic.find(item => item.type === "userMessage")!;
    expect(first).toMatchObject({ text: proposal.topics[0].message, replyFrom: "lead" });
    const spoken = topic.findIndex(item => item.type === "userMessage" && !item.replyFrom);
    expect(spoken).toBeGreaterThan(-1);
    expect(spoken).toBeLessThan(topic.findIndex(item => item.type === "topicResult"));
  });

  it("拒绝放错会话的交回条目和重复的提议", () => {
    const added = log("topic-main").flatMap(event => event.type === "ItemAdded" ? [event] : []);
    const result = added.find(e => e.item.type === "topicResult")!;
    const change = (fields: object, sessionId = "lead") => () => decodeEvent({ ...result, sessionId, item: { ...result.item, ...fields } });
    expect(change({})).not.toThrow();
    expect(change({ turnId: "t" }, "t-login")).not.toThrow();
    for (const broken of [change({}, "other"), change({}, "t-login"), change({ turnId: "t" }),
      change({ turnId: "t", deliveredToTurnId: "x" }, "t-login"), change({ topicSessionId: "lead" }), change({ revision: 0 }),
      change({ evidence: undefined }), change({ noEvidenceReason: "x" }), change({ recordPath: undefined })]) expect(broken).toThrow(TypeError);
    const proposal = added.find(e => e.item.type === "topicProposal")!.item;
    if (proposal.type !== "topicProposal") throw new Error("缺少提议");
    const [first, second] = proposal.topics;
    const failed = { ...first, firstMessageStatus: "failed" };
    const started = { ...proposal, topics: [{ ...failed, topicSessionId: "x" }] };
    expect(decodeItem(started)).toEqual(started);
    for (const topics of [[], [failed], [first, first], [{ ...first, topicSessionId: "x" }, { ...second, topicSessionId: "x" }]]) {
      expect(() => decodeItem({ ...proposal, topics })).toThrow(TypeError);
    }
  });

  it("长度按码点计，超出上限时拒绝", () => {
    const draft = { title: text(80), message: text(2000), toDecide: text(300) };
    const propose = { type: "ProposeTopics", sessionId: "lead", topics: Array(5).fill(draft) };
    expect(decodeCommand(propose)).toStrictEqual(propose);
    for (const topics of [Array(6).fill(draft), [{ ...draft, title: text(81) }], [{ ...draft, message: text(2001) }],
      [{ ...draft, toDecide: text(301) }], [{ ...draft, message: "\n" }]]) {
      expect(() => decodeCommand({ ...propose, topics })).toThrow(TypeError);
    }
    const submit = { type: "SubmitTopic", sessionId: "topic", conclusion: text(4000), evidence: Array(20).fill(text(1000)),
      tasks: Array(10).fill({ title: text(80), request: text(1000), decision: text(300) }), files: Array.from({ length: 50 }, (_, i) => `docs/${i}.md`) };
    expect(decodeCommand(submit)).toStrictEqual(submit);
    for (const fields of [{ conclusion: text(4001) }, { evidence: Array(21).fill("x") }, { evidence: [text(1001)] }, { evidence: [] },
      { tasks: Array(11).fill({ title: "x", request: "x" }) }, { tasks: [{ title: "x" }] }, { tasks: [{ title: text(81), request: "x" }] }, { files: ["a", "a"] }, { files: [text(1025)] }]) {
      expect(() => decodeCommand({ ...submit, ...fields })).toThrow(TypeError);
    }
  });

  it("用户命令和会话工具都不向对端 daemon 或插件开放", () => {
    for (const command of [{ type: "OpenTopic", sessionId: "lead" },
      { type: "SubmitTopic", sessionId: "topic", conclusion: "x", noEvidenceReason: "y" }]) {
      expect(canUsePeerCommand(decodeCommand(command)!)).toBe(false);
      expect(() => decodePluginRpc({ jsonrpc: "2.0", id: 1, method: "host.request", params: { command } })).toThrow();
    }
  });
});

it("对端能给已派出的任务发消息，请求里不能指定其他会话", () => {
  const command: SendRemoteMessage = { type: "SendRemoteMessage", key: { parentSessionId: "lead", delegationId: "d1" }, messageId: "m", text: "继续" };
  expect(canUsePeerCommand(command)).toBe(true);
  expect(decodeCommand({ ...command, sessionId: "other", config: { permissionMode: "full-access" } })).toStrictEqual(command);
  for (const fields of [{ text: "" }, { messageId: "" }, { steer: "yes" }, { key: { parentSessionId: "lead" } }]) {
    expect(() => decodeCommand({ ...command, ...fields })).toThrow(TypeError);
  }
});
