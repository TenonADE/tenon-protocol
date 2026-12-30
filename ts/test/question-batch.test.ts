import { describe, expect, it } from "vitest";
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, decodeMessage, isValidBatchResults, negotiatePeerFeatures,
  type AskQuestions, type QuestionBatchItem, type SessionItem,
} from "../src/index.js";
import { decodePluginRpc } from "../src/plugin-rpc.js";
import { exchange, log } from "./fixtures.js";

const text = (length: number) => "🌲".repeat(length);
const option = (label: string, description = "取舍") => ({ label, description });
const question = { question: "保留多久？", title: "保留", options: [option("7 天"), option("30 天")] };
const card = { type: "questionBatch", id: "q", turnId: "t", status: "pending", questions: [question, question] };

describe("提问卡", () => {
  it("结果类型与命令对应，同一张卡只收一次回答，未处理时不能再问或交回", () => {
    const frames = exchange("question-batch");
    const expected = new Map(frames.flatMap(f => f.type === "Request" ? [[f.requestId, commandResultTypes[f.command.type]] as const] : []));
    for (const f of frames) if (f.type === "Response") expect(f.result.type).toBe(expected.get(f.requestId));
    const codes = frames.flatMap(f => f.type === "Error" && f.error.type === "CommandError" ? [[f.requestId, f.error.code]] : []);
    expect(Object.fromEntries(codes)).toEqual({ "ask-again": "SessionBusy", submit: "SessionBusy", short: "InvalidArguments",
      unknown: "NotFound", "other-device": "NotPending" });
    const answers = frames.filter(f => f.type === "Response" && f.requestId === "answer");
    expect(answers).toHaveLength(2);
    expect(answers[0]).toStrictEqual(answers[1]);
  });

  it("同时最多一张在等，消息落库时卡片已处理，没送到时恢复等待", () => {
    const latest = new Map<string, SessionItem>();
    const states: string[] = [];
    for (const event of log("question-batch")) {
      if (!("item" in event)) continue;
      const { item } = event;
      latest.set(item.id, item);
      if (item.type === "questionBatch") states.push(`${item.id}:${item.status}`);
      const batches = [...latest.values()].filter(entry => entry.type === "questionBatch");
      const waiting = batches.filter(batch => batch.status === "pending");
      expect(waiting.length).toBeLessThanOrEqual(1);
      if (item.type !== "userMessage") continue;
      expect(waiting).toEqual([]);
      if (!item.answersTo) continue;
      const batch = latest.get(item.answersTo.itemId) as QuestionBatchItem;
      expect(batch.status).toBe("answered");
      for (const { question } of batch.questions) expect(item.text).toContain(question);
      if (item.answersTo.text) expect(item.text.endsWith("\n\n" + item.answersTo.text)).toBe(true);
    }
    expect(states).toEqual(["q1:pending", "q1:answered", "q1:pending", "q1:answered", "q2:pending", "q2:skipped"]);
  });

  it("回答逐题对应，没答为空对象", () => {
    const { questions } = decodeItem(card) as QuestionBatchItem;
    expect(isValidBatchResults(questions, [{ option: 1 }, {}])).toBe(true);
    expect(isValidBatchResults(questions, [{ option: 1 }])).toBe(false);
    expect(isValidBatchResults(questions, [{ option: 2 }, {}])).toBe(false);
    const answered = { ...card, status: "answered", results: [{ text: "14 天" }, {}] };
    expect(decodeItem(answered)).toStrictEqual(answered);
    for (const broken of [{ ...card, results: [{ option: 0 }, {}] }, { ...card, status: "answered" }, { ...answered, status: "skipped" },
      { ...answered, results: [{ option: 0 }] }, { ...answered, results: [{ option: 2 }, {}] }, { ...answered, results: [{}, {}] },
      { ...card, turnId: undefined }]) expect(() => decodeItem(broken)).toThrow(TypeError);
  });

  it("用户消息的正文始终非空，旧读端可照常显示", () => {
    const message = { type: "userMessage", id: "u", turnId: "t", status: "completed", text: "Q: 保留多久？\nA: 7 天", answersTo: { itemId: "q" } };
    expect(decodeItem(message)).toStrictEqual(message);
    for (const change of [{ text: "" }, { answersTo: {} }, { answersTo: { itemId: "q", text: "" } }]) {
      expect(() => decodeItem({ ...message, ...change })).toThrow(TypeError);
    }
    expect(() => decodeCommand({ type: "SendTurn", sessionId: "s", text: "" })).toThrow(TypeError);
  });

  it("长度按码点计，超出上限时拒绝", () => {
    const full = { question: text(300), title: text(30), options: ["a", "b", "c"].map(c => option(text(79) + c, text(200))) };
    const ask = { type: "AskQuestions", sessionId: "s", questions: Array(4).fill(full) };
    expect(decodeCommand(ask)).toStrictEqual(ask);
    for (const change of [{ question: text(301) }, { title: text(31) }, { options: [option(text(81)), option("b")] },
      { options: [option("a", text(201)), option("b")] }]) {
      expect(() => decodeCommand({ ...ask, questions: [{ ...full, ...change }] })).toThrow(TypeError);
    }
    const send = (length: number) => ({ type: "SendTurn", sessionId: "s", answers: { itemId: "q", results: [{ text: text(length) }] }, text: "" });
    expect(decodeCommand(send(2000))).toStrictEqual(send(2000));
    expect(() => decodeCommand(send(2001))).toThrow(TypeError);
  });

  it("跳过由两端协商，兼容原有的已失效状态，密文和表单不可跳过", () => {
    const feature = { questionSkipping: true };
    expect(negotiatePeerFeatures(feature, feature).questionSkipping).toBe(true);
    expect(negotiatePeerFeatures(feature, { questionBatches: true }).questionSkipping).toBe(false);
    const frames = exchange("question-skip");
    const request = frames.find(f => f.type === "Request" && f.command.type === "SkipQuestion");
    if (request?.type !== "Request") throw new Error("Missing SkipQuestion");
    expect(commandResultTypes[request.command.type]).toBe("Ok");
    expect(canUsePeerCommand(request.command)).toBe(false);
    const q = { type: "question", id: "q", turnId: "t", parentItemId: "p", prompt: "去哪？",
      status: "pending", options: [], allowFreeText: true, multiSelect: false, secret: false, canSkip: true };
    expect(decodeItem(q)).toStrictEqual(q);
    const skipped = { ...q, status: "expired", skipped: true };
    expect(decodeItem(skipped)).toStrictEqual(skipped);
    for (const change of [{ secret: true }, { status: "pending" }, { submission: { answer: { selected: [], text: "a" } } },
      { allowFreeText: false, options: [{ id: "accept", label: "同意" }], elicitation: { type: "url", serverName: "x", url: "https://example.org" } }]) {
      expect(() => decodeItem({ ...skipped, ...change })).toThrow();
    }
    expect(() => decodeCommand({ type: "SendTurn", sessionId: "s", text: "go", skipQuestions: ["q", "q"] })).toThrow();
  });

  it("独立协商，不向对端 daemon 或插件开放", () => {
    const feature = { questionBatches: true };
    expect(negotiatePeerFeatures(feature, feature).questionBatches).toBe(true);
    expect(negotiatePeerFeatures(feature, { topics: true }).questionBatches).toBe(false);
    const command = decodeCommand({ type: "AskQuestions", sessionId: "s", questions: [question] }) as AskQuestions;
    expect(canUsePeerCommand(command)).toBe(false);
    expect(() => decodePluginRpc({ jsonrpc: "2.0", id: 1, method: "host.request", params: { command } })).toThrow();
    expect(decodeMessage({ type: "Hello", versions: { min: 4, max: 4 }, features: feature })).toBeDefined();
  });
});
