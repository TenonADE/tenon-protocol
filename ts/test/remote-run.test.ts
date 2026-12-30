import { describe, expect, it } from "vitest";
import invalid from "../../fixtures/invalid/remote-run.json" with { type: "json" };
import {
  canResolveRemoteCallback, canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage,
  negotiatePeerFeatures, supportsRemoteDelegation,
  type Command, type Message, type RemoteRunEvent,
} from "../src/index.js";
import { exchange, log } from "./fixtures.js";

const peer = log<Message>("exchanges/remote-run");
const client = log<Message>("exchanges/remote-client");
const commands = [...peer, ...client].flatMap(frame => frame.type === "Request" ? [frame.command] : []);
function command<T extends Command["type"]>(type: T) {
  return commands.find(cmd => cmd.type === type) as Extract<Command, { type: T }>;
}
const open = command("OpenRemoteRun");
const events = peer.flatMap(frame => frame.type === "PeerStreamData" && frame.event.type === "RemoteRunEvent" ? [frame.event] : []);

describe("远端 Run", () => {
  it.each(["remote-run", "remote-client", "remote-exec"])("%s 按 v4 解码，结果匹配命令", name => {
    const expected = new Map<string, string>();
    for (const frame of exchange(name)) {
      if (frame.type === "Request") {
        expect(decodeCommand(frame.command)).toStrictEqual(frame.command);
        expected.set(frame.requestId, commandResultTypes[frame.command.type]);
      }
      if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
    }
  });

  it("首条输入和插话入队分开确认，子路由不能代替主轮确认", () => {
    const inputs = events.flatMap(e => e.data.type === "InputAccepted" ? [e.data] : []);
    expect(inputs.map(input => input.steerId)).toEqual([undefined, "s1"]);
    const event = { type: "RemoteRunEvent", runId: "run-b", turnId: "t", data: inputs[1] };
    const frame = { type: "PeerStreamData", streamId: "watch" };
    expect(() => decodeMessage({ ...frame, event: { ...event, route: "child" } })).toThrow(TypeError);
    expect(() => decodeMessage({ ...frame, event: { ...event, data: { ...event.data, accepted: false } } })).toThrow(TypeError);
  });

  it("进程启动不带程序和权限，标准输入按块限长，ready 可在同一调用内返回", () => {
    const frame = { type: "RemoteHostCall", runId: "r", callId: "c" };
    const start = { ...frame, input: { type: "process" } };
    expect(decodeMessage(start)).toEqual(start);
    const extra = decodeMessage({ ...frame, input: { type: "process", command: "sh", args: ["-c"], sandbox: "full" } });
    if (extra) expect(extra).toEqual(start);
    const stdin = { ...frame, input: { type: "stdin", text: "x".repeat(131072) } };
    expect(decodeMessage(stdin)).toEqual(stdin);
    expect(() => decodeMessage({ ...frame, input: { type: "stdin", text: stdin.input.text + "x" } })).toThrow(TypeError);
    const ready = { type: "RemoteHostReply", runId: "r", callId: "c", data: { type: "ready" } };
    expect(decodeCommand(ready)).toEqual(ready);
  });

  it("对端可开 Run 和回传结果，开关只由本机设置", () => {
    for (const frame of exchange("remote-exec")) {
      if (frame.type !== "Request" || !["OpenRemoteRun", "RemoteHostReply"].includes(frame.command.type)) continue;
      expect(canUsePeerCommand(frame.command)).toBe(true);
    }
    const peerId = command("CreateSession").remote!.peerId;
    const set = { type: "SetRemoteExecution", peerId, runtimeId: "r", enabled: true } as const;
    expect(decodeCommand(set)).toEqual(set);
    expect(canUsePeerCommand(set)).toBe(false);
  });

  it("能力位按连接协商，缺省关闭，与跨机委派和本机插件独立", () => {
    const on = { remoteRun: true };
    const enabled = negotiatePeerFeatures(on, on);
    expect(enabled).toMatchObject({ remoteRun: true, plugins: false });
    expect(supportsRemoteDelegation(enabled)).toBe(false);
    expect(negotiatePeerFeatures(on).remoteRun).toBe(false);
    expect(negotiatePeerFeatures(on, { remoteRun: false }).remoteRun).toBe(false);
  });

  it("开着授权的来源可用全部远端 Run 命令", () => {
    for (const frame of peer) if (frame.type === "Request") expect(canUsePeerCommand(frame.command)).toBe(true);
  });

  it("来源、工作目录和授权不能由请求指定，保留原始工具约束", () => {
    expect(decodeCommand({ ...open, sourcePeerId: "fake", cwd: "/tmp", access: "full" })).toStrictEqual(open);
    expect(() => decodeCommand({ ...open, tools: [...open.tools, ...open.tools] })).toThrow(TypeError);
    expect(() => decodeCommand({ ...open, tools: [{ ...open.tools[0], inputSchema: {} }] })).toThrow(TypeError);
  });

  it("输出分段保留子路由，每段非空并标明是否结束", () => {
    const event = events.find(e => e.route === "child")!;
    const chunk = (text: string, last?: boolean) => ({ type: "PeerStreamData", streamId: "s",
      event: { ...event, data: { type: "OutputChunk", text, last } } });
    const part = chunk("中文🦊", false);
    expect(decodeMessage(part)).toEqual(part);
    expect(() => decodeMessage(chunk("", true))).toThrow(TypeError);
    expect(() => decodeMessage(chunk("末段"))).toThrow(TypeError);
  });

  it("子 agent 明细沿 route 转发，父轮结束后仍能收到结果", () => {
    const started = events.find(e => e.data.type === "ChildStarted")!;
    expect(started.data).toMatchObject({ id: "child", watch: true });
    expect(events.filter(e => e.route === "child").map(e => e.data.type)).toEqual(["ItemAdded", "ItemDelta", "ItemUpdated"]);
    const ended = events.findIndex(e => e.data.type === "TurnEnded");
    expect(events[ended + 2].data).toMatchObject({ type: "ChildEnded", id: "child", status: "completed" });
    expect(events.filter(e => e.turnId === started.turnId && e.data.type === "TurnEnded")).toHaveLength(1);
  });

  it("后台命令可晚于 TurnEnded 更新，续写由 A 另开一轮，不带输入", () => {
    const jobs = events.flatMap((e, i) => e.data.type === "BackgroundTool" ? [{ i, status: e.data.item.status }] : []);
    const ended = events.findIndex(e => e.data.type === "TurnEnded");
    expect(jobs).toMatchObject([{ status: "running" }, { status: "completed" }]);
    expect(jobs[0]!.i).toBeLessThan(ended);
    expect(jobs[1]!.i).toBeGreaterThan(ended);
    const sent = commands.flatMap(cmd => cmd.type === "RemoteRunInput" && cmd.input.type === "send" ? [cmd.input] : []);
    expect(sent.map(input => input.continues)).toEqual([undefined, true, undefined]);
  });

  it("只接受本 Run、对应请求、原始选项内的回答", () => {
    const pending = new Map<string, RemoteRunEvent>();
    for (const frame of peer) {
      if (frame.type === "PeerStreamData" && frame.event.type === "RemoteRunEvent") {
        const { data } = frame.event;
        if (data.type === "Callback") pending.set(data.request.id, frame.event);
        if (data.type === "CallbackCancelled") expect(pending.delete(data.callbackId)).toBe(true);
      }
      if (frame.type !== "Request" || frame.command.type !== "ResolveRemoteCallback") continue;
      const cmd = frame.command;
      const event = pending.get(cmd.callbackId)!;
      expect(canResolveRemoteCallback(event, cmd)).toBe(true);
      expect(canResolveRemoteCallback(event, { ...cmd, runId: "other" })).toBe(false);
      expect(canResolveRemoteCallback(event, { ...cmd, callbackId: "other" })).toBe(false);
      expect(canResolveRemoteCallback(event, { ...cmd, result: { type: "approval", decision: "allowAlways" } })).toBe(false);
      expect(canResolveRemoteCallback(event, { ...cmd, result: { type: "question", answer: { selected: ["unknown"], text: "" } } })).toBe(false);
      const skip = { ...cmd, result: { type: "questionSkipped" } as const };
      expect(canResolveRemoteCallback(event, skip)).toBe(false);
      if (event.data.type === "Callback" && event.data.request.type === "question") {
        const request = { ...event.data.request, secret: false, elicitation: undefined, canSkip: true };
        expect(canResolveRemoteCallback({ ...event, data: { ...event.data, request } }, skip)).toBe(true);
      }
      pending.delete(cmd.callbackId);
    }
    expect(pending.size).toBe(0);
  });

  it("对话必须待答并关联本轮的真实工具，陌生回调不能执行", () => {
    const event = events.find(e => e.data.type === "Callback")!;
    const { data } = event;
    if (data.type !== "Callback") throw new Error("缺少回调");
    const read = (request: unknown) => decodeMessage({
      type: "PeerStreamData", streamId: "watch", event: { ...event, data: { ...data, request } },
    });
    expect(() => read({ ...data.request, parentItemId: "other" })).toThrow(TypeError);
    expect(() => read({ ...data.request, status: "answered", decision: "allowOnce" })).toThrow(TypeError);
    expect(() => read({ ...data.request, reviewingSession: "root" })).toThrow(TypeError);
    expect(read({ type: "future" })).toBeUndefined();
    expect(decodeCommand({ ...command("RemoteRunInput"), input: { type: "future" } })).toBeUndefined();
  });

  it("Run 记录执行它的电脑", () => {
    const started = log("remote-session").find(e => e.type === "RunStarted")!;
    expect(started.run.peerId).toBe(command("CreateSession").remote!.peerId);
    expect(() => decodeEntity({ ...started.run, peerId: "invalid" })).toThrow(TypeError);
  });

  it.each(invalid)("拒绝损坏的远端消息 %#", frame => {
    expect(() => decodeMessage(frame)).toThrow(TypeError);
  });
});
