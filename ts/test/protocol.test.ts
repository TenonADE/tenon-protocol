import { describe, expect, it, vi } from "vitest";
import commands from "../../fixtures/valid/commands.json" with { type: "json" };
import events from "../../fixtures/valid/events.json" with { type: "json" };
import messages from "../../fixtures/valid/messages.json" with { type: "json" };
import invalid from "../../fixtures/invalid/messages.json" with { type: "json" };
import futureCommand from "../../fixtures/unknown/command.json" with { type: "json" };
import futureEvent from "../../fixtures/unknown/event.json" with { type: "json" };
import snapshot from "../../fixtures/unknown/snapshot.json" with { type: "json" };
import {
  canTransitionDelegation,
  decodeCommand,
  decodeEntity,
  decodeEvent,
  decodeMessage,
  negotiateVersion,
  PROTOCOL_VERSIONS,
} from "../src/index.js";

it("加载 Schema 时 Ajv 没有严格模式警告", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.resetModules();
  await import("../src/index.js");
  await import("../src/plugin-rpc.js");
  await import("../src/plugin-manifest.js");
  expect(warn.mock.calls).toEqual([]);
  warn.mockRestore();
}, 20_000);

describe("v4 消息", () => {
  it.each(messages)("保留合法消息 $type (%#)", (message) => {
    expect(decodeMessage(message)).toStrictEqual(message);
  });

  it.each(commands)("解码命令 $type 及其请求", (command) => {
    expect(decodeCommand(command)).toStrictEqual(command);
    const request = { type: "Request", requestId: "r", command };
    expect(decodeMessage(request)).toStrictEqual(request);
  });

  it.each(events)("解码事件 $type 及其流消息", (event) => {
    expect(decodeEvent(event)).toStrictEqual(event);
    const stream = { type: "StreamData", streamId: "stream1", event };
    expect(decodeMessage(stream)).toStrictEqual(stream);
  });

  it.each(invalid)("拒绝非法消息 $type (%#)", (message) => {
    expect(() => decodeMessage(message)).toThrow();
  });
});

describe("向前兼容", () => {
  it("逐层忽略未知字段，不改动输入，也不扫描未知字段中的标签", () => {
    const input = {
      type: "Request",
      requestId: "r",
      extra: { type: "Future" },
      command: { type: "ListProjects", sessionId: "ignored", options: [null] },
    };
    expect(decodeMessage(input)).toStrictEqual({
      type: "Request",
      requestId: "r",
      command: { type: "ListProjects" },
    });
    expect(input.command.sessionId).toBe("ignored");
  });

  it("丢弃整个未知消息，以及包含未知命令或枚举值的独立消息", () => {
    expect(decodeMessage({ type: "FutureMessage" })).toBeUndefined();
    expect(decodeMessage(futureCommand)).toBeUndefined();
    expect(decodeCommand(futureCommand.command)).toBeUndefined();
    expect(decodeMessage({
      type: "Error",
      requestId: "r",
      error: { type: "UnsupportedCapability", runtimeId: "r1", capability: "future" },
    })).toBeUndefined();
  });

  it("Welcome 的 daemon 忽略未知字段，陌生的 install 值会丢弃整条握手消息", () => {
    const welcome = { type: "Welcome", versions: { min: 4, max: 4 }, version: 4, daemon: { version: "0.2.0" } };
    expect(decodeMessage({ ...welcome, daemon: { ...welcome.daemon, future: true } })).toStrictEqual(welcome);
    expect(decodeMessage({ ...welcome, daemon: { ...welcome.daemon, install: "future" } })).toBeUndefined();
  });

  it("快照只移除未知实体和条目，保留原顺序及水位", () => {
    const result = snapshot.result;
    expect(decodeMessage(snapshot)).toStrictEqual({
      ...snapshot,
      result: {
        ...result,
        entities: [result.entities[0], result.entities[2], result.entities[4]],
        items: [result.items[0], result.items[2]],
      },
    });
    expect(result.entities).toHaveLength(5);
    expect(decodeEntity(result.entities[1])).toBeUndefined();
  });

  it("有未知项时仍拒绝同一列表内损坏的已知项", () => {
    const entities = [{ type: "Job" }, { type: "Session", id: "s1" }];
    expect(() => decodeMessage({ ...snapshot, result: { ...snapshot.result, entities } })).toThrow(TypeError);
  });

  it("按会话保留未知事件的 cursor，不保留未知载荷", () => {
    const placeholder = { type: "unknown-event", originalType: "ReasoningDelta", sessionId: "s1", seq: 12 };
    expect(decodeMessage(futureEvent)).toStrictEqual({ ...futureEvent, event: placeholder });
    expect(decodeEvent(futureEvent.event)).toStrictEqual(placeholder);
    expect(decodeEvent(placeholder)).toStrictEqual(placeholder);
    expect(decodeEvent({ ...futureEvent.event, sessionId: "s2" })).toStrictEqual({
      ...placeholder, sessionId: "s2",
    });
  });

  it("事件标签缺失或错型时不生成占位事件", () => {
    for (const type of [undefined, 42, null, ""]) {
      expect(() => decodeEvent({ type, sessionId: "s", seq: 1 })).toThrow(TypeError);
    }
    expect(() => decodeEvent({ type: "ItemDelta", sessionId: "s", seq: 1 })).toThrow(TypeError);
  });

  it("流里未知条目或追加字段保留序号，已知条目损坏仍报错", () => {
    const base = { sessionId: "s", seq: 5 };
    for (const event of [
      { ...base, type: "ItemAdded", item: { type: "FutureItem" } },
      { ...base, type: "ItemUpdated", item: { type: "FutureItem" } },
      { ...base, type: "ItemDelta", itemId: "i", field: "future", delta: "..." },
    ]) {
      const stream = { type: "StreamData", streamId: "st", event };
      const placeholder = { ...base, type: "unknown-event", originalType: event.type };
      expect(decodeEvent(event)).toStrictEqual(placeholder);
      expect(decodeMessage(stream)).toStrictEqual({ ...stream, event: placeholder });
    }
    expect(() => decodeEvent({ ...base, type: "ItemAdded", item: { type: "tool" } })).toThrow(TypeError);
  });
});

describe("版本协商", () => {
  it.each([
    [PROTOCOL_VERSIONS, PROTOCOL_VERSIONS, 4],
    [PROTOCOL_VERSIONS, { min: 1, max: 3 }, null],
    [PROTOCOL_VERSIONS, { min: 5, max: 6 }, null],
    [{ min: 1, max: 3 }, { min: 2, max: 4 }, 3],
    [{ min: 2, max: 3 }, { min: 1, max: 5 }, 3],
    [{ min: 1, max: 2 }, { min: 2, max: 3 }, 2],
    [{ min: 1, max: 2 }, { min: 3, max: 4 }, null],
  ] as const)("对称选择交集的最高版本 %#", (a, b, expected) => {
    expect(negotiateVersion(a, b)).toBe(expected);
    expect(negotiateVersion(b, a)).toBe(expected);
  });

  it("拒绝空区间、非正版本和小数", () => {
    for (const range of [{ min: 2, max: 1 }, { min: 0, max: 2 }, { min: 1, max: 1.5 }]) {
      expect(() => negotiateVersion(PROTOCOL_VERSIONS, range)).toThrow(RangeError);
    }
  });
});

describe("委派", () => {
  it("可以请求输入、恢复、报告和完成，不能越过回执", () => {
    const path = ["queued", "accepted", "running", "awaiting_input", "running", "reported", "completed"] as const;
    for (let i = 1; i < path.length; i++) {
      expect(canTransitionDelegation(path[i - 1], path[i])).toBe(true);
    }
    expect(canTransitionDelegation("queued", "running")).toBe(false);
    expect(canTransitionDelegation("running", "completed")).toBe(false);
  });

  it("断线后按原委派核对，核对和续聊均不重新入队", () => {
    expect(canTransitionDelegation("running", "unknown")).toBe(true);
    expect(canTransitionDelegation("unknown", "reported")).toBe(true);
    expect(canTransitionDelegation("unknown", "queued")).toBe(false);
    for (const state of ["completed", "failed", "cancelled"] as const) {
      expect(canTransitionDelegation(state, "running")).toBe(true);
      expect(canTransitionDelegation(state, "queued")).toBe(false);
    }
  });
});
