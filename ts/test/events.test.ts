import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyItemDelta, decodeEvent, decodeItem, decodeMessage } from "../src/index.js";
import type { Message, Run, SessionEvent, SessionItem, Turn } from "../src/index.js";
import { log } from "./fixtures.js";

const directory = new URL("../../fixtures/events/", import.meta.url);
const files = readdirSync(directory).filter(file => file.endsWith(".ndjson")).map(file => file.slice(0, -".ndjson".length));

// 以客户端的顺序回放样例。更新替换同一位置的整条内容，增量只追加一次。
function replay(events: SessionEvent[], initial: SessionItem[] = []) {
  const items = new Map(initial.map(item => [item.id, item]));
  for (const event of events) {
    if (event.type === "ItemAdded" || event.type === "ItemUpdated") {
      const { item } = event;
      const previous = items.get(item.id);
      if (event.type === "ItemAdded") expect(previous).toBeUndefined();
      else {
        expect(previous?.type).toBe(item.type);
        expect(previous?.turnId).toBe(item.turnId);
        expect(previous?.parentItemId).toBe(item.parentItemId);
      }
      if (item.type === "approval" || item.type === "question") {
        expect(items.get(item.parentItemId)?.type).toBe("tool");
      }
      items.set(item.id, item);
    } else if (event.type === "ItemDelta") {
      const item = items.get(event.itemId);
      if (!item) throw new Error("缺少增量目标");
      items.set(item.id, applyItemDelta(item, event));
    }
  }
  return [...items.values()];
}

describe("NDJSON 会话日志", () => {
  it.each(files)("%s 可独立校验、按序回放并生成快照", file => {
    const events = log(file);
    const [created] = events;
    const started = events.find(e => e.type === "RunStarted");
    const turn = events.find(e => e.type === "TurnStarted");
    if (created.type !== "SessionCreated" || !started || !turn) {
      throw new Error("缺少会话、运行或轮次起点");
    }
    const sessionId = created.session.id;
    expect(started.run.sessionId).toBe(sessionId);
    expect(turn.turn.runId).toBe(started.run.id);
    const runs = new Map<string, Run>();
    const turns = new Map<string, Turn>();
    let session = created.session;
    // 从最后一次替换前续传。只有新增时取日志中点。
    const lastUpdate = events.findLastIndex(event => event.type === "ItemUpdated");
    const cursor = lastUpdate < 0 ? Math.floor(events.length / 2) : lastUpdate;
    for (const [index, event] of events.entries()) {
      expect(event).toMatchObject({ sessionId, seq: index + 1 });
      expect(decodeEvent(event)).toStrictEqual(event);
      const stream = { type: "StreamData", streamId: "sub", event };
      expect(decodeMessage(stream)).toStrictEqual(stream);
      if (event.type === "RunStarted") {
        expect(runs.has(event.run.id)).toBe(false);
        runs.set(event.run.id, event.run);
        expect(event.run.runtimeId).toBe(session.runtimeId);
      } else if (event.type === "SessionUpdated") {
        session = event.session;
      } else if (event.type === "TurnStarted") {
        expect(runs.get(event.turn.runId)?.status).toBe("running");
        expect(session.config).toStrictEqual(event.turn.config);
        expect(turns.has(event.turn.id)).toBe(false);
        turns.set(event.turn.id, event.turn);
      } else if (event.type === "TurnEnded") {
        const current = turns.get(event.turnId)!;
        expect(current.status).toBe("running");
        turns.set(current.id, {
          ...current, status: event.status, ...(event.reason && { reason: event.reason }), ...(event.error && { error: event.error }),
          ...(event.endedAt !== undefined && { endedAt: event.endedAt }),
        });
      } else if (event.type === "RunEnded") {
        const current = runs.get(event.runId)!;
        expect(current.status).toBe("running");
        expect([...turns.values()].some(t => t.runId === current.id && t.status === "running")).toBe(false);
        runs.set(current.id, { ...current, status: event.status });
      } else if ("item" in event) {
        expect(decodeItem(event.item)).toStrictEqual(event.item);
        if (event.item.turnId) expect(turns.has(event.item.turnId)).toBe(true);
      }
      if (event.seq === cursor || event.seq === events.length) {
        const water = event.seq;
        const result = {
          type: "Snapshot", sessionId, cursor: water, items: replay(events.slice(0, water)),
          entities: [session, ...runs.values(), ...turns.values()],
        };
        const response = { type: "Response", requestId: "snapshot", result };
        expect(decodeMessage(response)).toStrictEqual(response);
        expect(replay(events.slice(water), result.items)).toStrictEqual(replay(events));
      }
    }
    expect(events.at(-1)?.type).toBe("RunEnded");
    expect([...runs.values()].some(run => run.status === "running")).toBe(false);
    const items = replay(events);
    expect(items.find(item => item.type !== "pluginActivity")).toMatchObject({ type: "userMessage", text: turn.turn.text });
    expect(items.some(item => ["pending", "running"].includes(item.status))).toBe(false);
  });

  it("交接回本机的会话无远端目标，拒绝错会话和重复绑定", () => {
    const sessions = log<Message>("exchanges/remote-client")
      .flatMap(f => f.type === "StreamData" && f.event.type === "SessionCreated" ? [f.event] : []);
    const [local, remote] = sessions;
    expect(local.sessionId).not.toBe(remote.sessionId);
    expect(local.session).not.toHaveProperty("remote");
    expect(remote.session.remote?.workspaceProvider).toBe("remote-hand");
    expect(() => decodeEvent({ ...local, sessionId: "other" })).toThrow(TypeError);
    const plugins = [{ pluginId: "p" }, { pluginId: "p" }];
    expect(() => decodeEvent({ ...local, session: { ...local.session, plugins } })).toThrow(TypeError);
  });

  it("工作区和轮次钩子分别占一项，进度替换最新消息", () => {
    const events = log("remote-mirror");
    expect(replay(events.slice(0, 3))).toMatchObject([{ phase: "prepare", status: "running", message: "正在准备镜像" }]);
    const activities = replay(events).filter(item => item.type === "pluginActivity");
    expect(activities).toMatchObject([
      { phase: "prepare", status: "completed", message: "镜像就绪" },
      { phase: "turnStarting", status: "completed", turnId: "t" },
      { phase: "turnEnding", status: "completed", turnId: "t", message: "写回完成" },
    ]);
    for (const status of ["failed", "cancelled"]) {
      expect(decodeItem({ ...activities[0], status })).toMatchObject({ status });
    }
    expect(decodeItem({ ...activities[0], status: "pending" })).toBeUndefined();
    expect(() => decodeItem({ ...activities[0], phase: "turnEnding" })).toThrow(TypeError);
    expect(() => decodeItem({ ...activities[0], pluginId: "../x" })).toThrow(TypeError);
    expect(() => decodeItem({ ...activities[0], message: "" })).toThrow(TypeError);
  });

  it("文本和命令输出在终态到达前已经可读，保留空格和换行", () => {
    const stream = log("streaming");
    expect(replay(stream.slice(0, 9)).at(-1)).toMatchObject({ text: "Tenon " });
    expect(replay(stream.slice(0, 10))).toStrictEqual([
      expect.objectContaining({ type: "userMessage" }),
      expect.objectContaining({ type: "reasoning", text: "先确认项目用途。" }),
      expect.objectContaining({ type: "agentMessage", text: "Tenon 管理跨设备会话。" }),
    ]);
    const command = log("execute");
    const output = "Running tests\n2 passed\n";
    expect(replay(command.slice(0, 7)).at(-1)).toMatchObject({ output });
    expect(replay(command).at(-1)).toMatchObject({ output, exitCode: 0 });
  });

  it("时间随条目整条替换，增量收尾时带上结束时间，未结束时不能带", () => {
    const events = log("streaming");
    const [user, reasoning, message] = replay(events);
    expect(user).not.toHaveProperty("endedAt");
    expect(reasoning!.endedAt! - reasoning!.startedAt!).toBe(1000);
    const running = replay(events.slice(0, 10)).at(-1)!;
    const last = { type: "ItemDelta", sessionId: "s-stream", seq: 11, itemId: running.id, field: "text", delta: "" } as const;
    const end = { ...last, endStatus: "completed", endedAt: message!.endedAt } as const;
    expect(applyItemDelta(running, decodeEvent(end) as typeof end)).toStrictEqual(message);
    expect(() => decodeEvent({ ...last, delta: "x", endedAt: 1 })).toThrow(TypeError);
    expect(() => decodeEvent({ ...end, endedAt: 1.5 })).toThrow(TypeError);
  });

  it("多段 diff 保留行号和文本，计划更新不产生重复卡片", () => {
    const edit = replay(log("edit")).at(-1);
    expect(edit).toMatchObject({ content: [{
      type: "diff", additions: 3, deletions: 2, truncated: false,
      hunks: [{ oldStart: 1, newText: "# Tenon\n\n" }, { oldStart: 11, newStart: 12 }],
    }] });
    const plans = replay(log("plan")).filter(item => item.type === "plan");
    expect(plans).toMatchObject([{ steps: [{ status: "completed" }, { status: "completed" }] }]);
  });

  it.each([
    ["execute", "output"], ["subagent-parent", "result"],
  ] as const)("%s 的长原文可以在单帧上限内分段收尾", (file, field) => {
    const events = log(file).slice(0, 5);
    const initial = replay(events).at(-1)!;
    const chunk = "一行输出。\n".repeat(24000);
    const fullText = chunk.repeat(4);
    const terminal = field === "output" ? { exitCode: 0 } : {};
    expect(Buffer.byteLength(fullText)).toBeGreaterThan(1024 * 1024);
    for (let i = 0; i < 5; i++) {
      const event = {
        type: "ItemDelta", sessionId: events[0].sessionId, seq: events.length + 1, itemId: initial.id, field,
        ...(i < 4 ? { delta: chunk } : { delta: "", endStatus: "completed", ...terminal }),
      };
      const frame = { type: "StreamData", streamId: "st", event };
      expect(Buffer.byteLength(JSON.stringify(frame))).toBeLessThan(1024 * 1024);
      const message = decodeMessage(frame);
      if (message?.type !== "StreamData") throw new Error("增量丢失");
      events.push(message.event);
    }
    const final = replay(events).at(-1);
    expect(decodeItem(final)).toStrictEqual({ ...initial, status: "completed", [field]: fullText, ...terminal });
  });

  it("子任务原文也能分段追加，拒绝错条目、错字段或终态后的增量", () => {
    const start = replay(log("subagent-parent").slice(0, 5)).at(-1)!;
    const event = { type: "ItemDelta", sessionId: "s-parent", seq: 6, itemId: start.id, field: "task", delta: "补充" } as const;
    if (start.type !== "subagent") throw new Error("缺少子任务");
    expect(applyItemDelta(start, event)).toMatchObject({ task: start.task + "补充" });
    expect(() => applyItemDelta(start, { ...event, itemId: "unknown" })).toThrow();
    expect(() => applyItemDelta(start, { ...event, field: "output" })).toThrow();
    expect(() => applyItemDelta({ ...start, status: "failed" }, event)).toThrow();
    expect(() => decodeEvent({ ...event, endStatus: "completed" })).toThrow();
    expect(() => decodeEvent({ ...event, exitCode: 0 })).toThrow();
    expect(() => decodeEvent({ ...event, field: "text", endStatus: "completed", exitCode: 0 })).toThrow();
  });

  it("子会话独立计数，父卡片保留完整任务、结果和双向链接，工具只在子日志", () => {
    const parent = log("subagent-parent");
    const child = log("subagent-child");
    const main = replay(parent);
    const details = replay(child);
    expect(main.map(item => item.type)).toEqual(["userMessage", "subagent", "agentMessage"]);
    expect(details.map(item => item.type)).toEqual(["userMessage", "tool", "agentMessage"]);
    expect(child[0]).toMatchObject({ seq: 1, session: {
      kind: "subagent", readOnly: true, parentSessionId: parent[0].sessionId, parentItemId: main[1].id,
    } });
    if (details[0].type !== "userMessage" || details[2].type !== "agentMessage") throw new Error("子会话消息缺失");
    expect(main[1]).toMatchObject({
      childSessionId: child[0].sessionId, task: details[0].text, result: details[2].text, status: "completed",
    });
  });
});
