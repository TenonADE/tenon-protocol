import { describe, expect, it } from "vitest";
import invalid from "../../fixtures/invalid/remote-run.json" with { type: "json" };
import {
  canResolveRemoteCallback, canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage,
  negotiatePeerFeatures, resolveDelegate, supportsRemoteDelegation,
  type Command, type Message, type RemoteRunEvent,
} from "../src/index.js";
import { MAX_FRAME_BYTES, protectedRecordByteLength } from "../src/connection/index.js";
import { exchange, log } from "./fixtures.js";

const peer = log<Message>("exchanges/remote-run");
const client = log<Message>("exchanges/remote-client");
const commands = [...peer, ...client].flatMap(frame => frame.type === "Request" ? [frame.command] : []);
function command<T extends Command["type"]>(type: T) {
  return commands.find(cmd => cmd.type === type) as Extract<Command, { type: T }>;
}
const open = command("OpenRemoteRun");
const events = peer.flatMap(frame => frame.type === "PeerStreamData" && frame.event.type === "RemoteRunEvent" ? [frame.event] : []);

describe("远端 Run 与插件通道", () => {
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

  it("省略提供者和工作区键才是远程执行，只有完全档可开 Run 或回传结果", () => {
    const { workspaceProvider, workspaceKey, ...direct } = open;
    expect(decodeCommand(direct)).toEqual(direct);
    expect(() => decodeCommand({ ...direct, workspaceProvider })).toThrow(TypeError);
    expect(() => decodeCommand({ ...direct, workspaceKey })).toThrow(TypeError);
    for (const frame of exchange("remote-exec")) {
      if (frame.type !== "Request" || !["OpenRemoteRun", "RemoteHostReply"].includes(frame.command.type)) continue;
      expect(canUsePeerCommand("full", frame.command)).toBe(true);
      expect(canUsePeerCommand("collaborate", frame.command)).toBe(false);
    }
    const peerId = command("CreateSession").remote!.peerId;
    const set = { type: "SetRemoteExecution", peerId, runtimeId: "r", enabled: true } as const;
    expect(decodeCommand(set)).toEqual(set);
    expect(canUsePeerCommand("full", set)).toBe(false);
    expect(decodeCommand({ ...command("CreateSession"), remote: { peerId } })).toMatchObject({ remote: { peerId } });
  });

  it("两个能力位分别协商，缺省关闭，与跨机委派和本机插件独立", () => {
    const both = { remoteRun: true, pluginPeer: true };
    const enabled = negotiatePeerFeatures(both, both);
    expect(enabled).toMatchObject({ ...both, plugins: false });
    expect(supportsRemoteDelegation(enabled)).toBe(false);
    expect(negotiatePeerFeatures(both)).toMatchObject({ remoteRun: false, pluginPeer: false });
    expect(negotiatePeerFeatures({ remoteRun: true }, both)).toMatchObject({ remoteRun: true, pluginPeer: false });
    expect(negotiatePeerFeatures(both, { ...both, remoteRun: false })).toMatchObject({ remoteRun: false, pluginPeer: true });
  });

  it("只读仅能查询目录，协作不能越过 auto，完全档才能传插件请求", () => {
    for (const frame of peer) {
      if (frame.type !== "Request") continue;
      const cmd = frame.command;
      expect(canUsePeerCommand("read-only", cmd)).toBe(cmd.type === "ListRemoteRuntimes");
      expect(canUsePeerCommand("collaborate", cmd)).toBe(cmd.type !== "PluginRequest");
      expect(canUsePeerCommand("full", cmd)).toBe(true);
    }
    const config = { permissionMode: "full-access" as const };
    expect(canUsePeerCommand("collaborate", { ...open, config })).toBe(false);
    expect(canUsePeerCommand("collaborate", { ...open, unattended: true })).toBe(false);
    const input = command("RemoteRunInput");
    expect(canUsePeerCommand("collaborate", { ...input, input: { type: "configure", config, unattended: false } })).toBe(false);
    const send = commands.find(cmd => cmd.type === "RemoteRunInput" && cmd.input.type === "send");
    if (send?.type !== "RemoteRunInput" || send.input.type !== "send") throw new Error("缺少首轮");
    expect(canUsePeerCommand("collaborate", { ...send, input: { type: "send", turn: { ...send.input.turn, config } } })).toBe(false);
  });

  it("来源、工作目录和授权不能由请求指定，保留原始工具约束和插件数据", () => {
    for (const cmd of [open, command("PluginRequest")]) {
      expect(decodeCommand({ ...cmd, sourcePeerId: "fake", cwd: "/tmp", access: "full" })).toStrictEqual(cmd);
    }
    expect(() => decodeCommand({ ...open, tools: [...open.tools, ...open.tools] })).toThrow(TypeError);
    expect(() => decodeCommand({ ...open, workspaceKey: "" })).toThrow(TypeError);
    expect(() => decodeCommand({ ...open, tools: [{ ...open.tools[0], inputSchema: {} }] })).toThrow(TypeError);
  });

  it("插件请求和响应均按含信封的 UTF-8 帧计入连接层 1 MiB 上限", () => {
    const frames = peer.filter(frame => "requestId" in frame && frame.requestId === "sync");
    expect(frames.map(frame => frame.type)).toEqual(["Request", "Response"]);
    for (const frame of frames) {
      const bytes = (text: string) => Buffer.byteLength(JSON.stringify(frame, (key, value) => key === "payload" ? text : value));
      const payload = "镜像" + "x".repeat(MAX_FRAME_BYTES - bytes("镜像"));
      expect(bytes(payload)).toBe(MAX_FRAME_BYTES);
      expect(() => protectedRecordByteLength(bytes(payload))).not.toThrow();
      expect(() => protectedRecordByteLength(bytes(payload + "x"))).toThrow();
    }
  });

  it("子 agent 明细沿 route 转发，父轮结束后仍能收到结果", () => {
    const started = events.find(e => e.data.type === "ChildStarted")!;
    expect(started.data).toMatchObject({ id: "child", watch: true });
    expect(events.filter(e => e.route === "child").map(e => e.data.type)).toEqual(["ItemAdded", "ItemDelta", "ItemUpdated"]);
    const ended = events.findIndex(e => e.data.type === "TurnEnded");
    expect(events[ended + 2].data).toMatchObject({ type: "ChildEnded", id: "child", status: "completed" });
    expect(events.filter(e => e.turnId === started.turnId && e.data.type === "TurnEnded")).toHaveLength(1);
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
    expect(read({ type: "PluginRequest" })).toBeUndefined();
    expect(decodeCommand({ ...command("RemoteRunInput"), input: { type: "future" } })).toBeUndefined();
  });

  it("镜像委派沿用 A 的项目与上游，可选其他本机项目，不能指定 B 的基线", () => {
    const create = client.find(frame => frame.type === "Response" && frame.result.type === "Session");
    if (create?.type !== "Response" || create.result.type !== "Session") throw new Error("缺少发起会话");
    const parent = create.result;
    const delegate = command("Delegate");
    expect(resolveDelegate(delegate, parent)).toMatchObject({ projectId: parent.projectId, config: { permissionMode: "auto" } });
    expect(resolveDelegate({ ...delegate, projectId: "other" }, parent).projectId).toBe("other");
    expect(() => decodeCommand({ ...delegate, base: { type: "Branch", value: "main" } })).toThrow(TypeError);
    expect(() => decodeCommand({ ...delegate, fetch: true })).toThrow(TypeError);
    const mirror = log("remote-mirror");
    const [created] = mirror;
    const started = mirror.find(e => e.type === "RunStarted");
    if (created.type !== "SessionCreated" || !started) throw new Error("缺少镜像日志");
    expect(created.session.remote).toEqual({ peerId: delegate.targetPeerId, workspaceProvider: delegate.workspaceProvider });
    expect(created.session.delegatedFrom).toEqual({ sessionId: parent.id, delegationId: delegate.delegationId });
    expect(started.run.peerId).toBe(delegate.targetPeerId);
    expect(() => decodeEntity({ ...started.run, peerId: "invalid" })).toThrow(TypeError);
  });

  it.each(invalid)("拒绝损坏的远端消息 %#", frame => {
    expect(() => decodeMessage(frame)).toThrow(TypeError);
  });
});
