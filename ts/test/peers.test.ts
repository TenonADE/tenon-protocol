import { describe, expect, it } from "vitest";
import invalid from "../../fixtures/invalid/peers.json" with { type: "json" };
import future from "../../fixtures/unknown/peers.json" with { type: "json" };
import {
  appendRemoteReceipt, canUsePeerCommand, checkRemoteReceipt, commandResultTypes, decodeCommand, decodeEntity, decodeItem, decodeMessage,
  effectivePeerAccess, negotiatePeerFeatures, remoteDelegationPathError, remotePermissionError, remoteReceiptOrder,
  resolveDelegate, supportsRemoteDelegation,
} from "../src/index.js";
import type { Command, CommandResult, Message, PeerEvent, PeerFeatures, RemoteReceipt } from "../src/index.js";
import { MAX_FRAME_BYTES } from "../src/connection/index.js";
import { exchange, log } from "./fixtures.js";

const frames = log<Message>("exchanges/peers-normal");
const commands = frames.flatMap(frame => frame.type === "Request" ? [frame.command] : []);
function command<T extends Command["type"]>(type: T) {
  return commands.find(cmd => cmd.type === type) as Extract<Command, { type: T }>;
}
function result<T extends CommandResult["type"]>(type: T) {
  return frames.flatMap(frame => frame.type === "Response" ? [frame.result] : [])
    .find(value => value.type === type) as Extract<CommandResult, { type: T }>;
}
function response(result: unknown) {
  return decodeMessage({ type: "Response", requestId: "r", result });
}
function stream(event: PeerEvent) {
  return decodeMessage({ type: "PeerStreamData", streamId: "watch", event });
}
const features: PeerFeatures = { peerBinding: true, remoteDelegation: true, delegationSync: true, remoteAttention: true };

describe("跨机 v4 契约", () => {
  it("管理、派发、拒绝和补推消息均按 requestId 配对，结果符合命令映射", () => {
    for (const name of ["normal", "refusals", "replay"]) {
      const expected = new Map<string, string>();
      for (const frame of exchange("peers-" + name)) {
        if (frame.type === "Request") {
          expect(decodeCommand(frame.command)).toStrictEqual(frame.command);
          expected.set(frame.requestId, commandResultTypes[frame.command.type]);
        }
        if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
      }
    }
  });

  it("四项能力逐位取交集，旧端缺能力仍能使用本机 v4", () => {
    expect(supportsRemoteDelegation(negotiatePeerFeatures(features, features))).toBe(true);
    const old = exchange("peers-refusals").at(-1);
    if (old?.type !== "Welcome") throw new Error("缺少旧端握手");
    expect(old.version).toBe(4);
    expect(supportsRemoteDelegation(negotiatePeerFeatures(features, old.features))).toBe(false);
    for (const key of Object.keys(features)) {
      expect(supportsRemoteDelegation(negotiatePeerFeatures({ ...features, [key]: false }, features))).toBe(false);
    }
    expect(decodeCommand({ type: "SubscribeAttention" })).toBeUndefined();
    expect(decodeMessage({ type: "AttentionChanged" })).toBeUndefined();
  });

  it.each(invalid)("拒绝非法身份、来源、状态和回执 %#", frame => {
    expect(() => decodeMessage(frame)).toThrow(TypeError);
    if ("command" in frame) expect(() => decodeCommand(frame.command)).toThrow(TypeError);
  });

  it("待办全量替换，丢弃正文和陌生字段，卡片保留引用", () => {
    const changes = frames.flatMap(frame => frame.type === "PeerStreamData"
      && frame.event.type === "RemoteDelegationChanged" ? [frame] : []);
    expect(decodeMessage(future)).toStrictEqual(changes[1]);
    expect(changes.map(frame => frame.event.type === "RemoteDelegationChanged" && frame.event.pending?.length))
      .toEqual([0, 1, 0]);
    const item = { type: "delegation", id: "i", status: "pending", task: "测试", notification: "after_turn",
      delegation: { ...result("Delegation"), state: "awaiting_input" }, pending: future.event.pending };
    expect(decodeItem(item)).toMatchObject({ pending: [{ status: "pending", sessionId: "native" }] });
    expect(() => decodeItem({ ...item, pending: [...item.pending, ...item.pending] })).toThrow(TypeError);
  });

  it("目录可以列出多个 Runtime，提交只能固定到一个目标", () => {
    const { targets, base } = result("ResolvedTarget");
    const other = { ...targets[0], runtime: { ...targets[0].runtime, id: "r2" } };
    const directory = { type: "ResolvedTarget", targets: [...targets, other] };
    expect(response(directory)).toMatchObject({ result: directory });
    expect(() => response({ ...directory, base })).toThrow(TypeError);
    expect(() => response({ ...directory, targets: [{ ...other, deviceId: "other" }] })).toThrow(TypeError);
  });

  it("只接受合法基线，受理前固定分支，fetch 不隐式开启", () => {
    const accept = command("AcceptRemoteDelegation");
    const delegate = command("Delegate");
    for (const cmd of [delegate, command("ResolveDelegationTarget"), accept]) {
      const { fetch, ...rest } = cmd;
      expect(fetch).toBe(true);
      expect(decodeCommand(rest)).toStrictEqual(rest);
      expect(() => decodeCommand({ ...cmd, fetch: "false" })).toThrow(TypeError);
    }
    expect(() => decodeCommand({ ...accept, base: delegate.base })).toThrow(TypeError);
    for (const value of ["-f", "HEAD~1", "a..b", "/tmp/main", "a/.git", "a.lock", "main@{1}", "a:b", "a b", "a[b"]) {
      expect(() => decodeCommand({ ...delegate, base: { type: "Branch", value } })).toThrow(TypeError);
    }
    const base = { type: "Commit", value: "a".repeat(64) };
    expect(decodeCommand({ ...delegate, base })).toMatchObject({ base });
    expect(() => decodeCommand({ ...delegate, base: { ...base, resolvedCommit: "b".repeat(64) } })).toThrow(TypeError);
    const parent = result("ListSessionsResult").sessions[0];
    expect(() => resolveDelegate({ ...delegate, projectId: undefined }, parent)).toThrow(TypeError);
    expect(decodeCommand({ ...delegate, parentContext: accept.parentContext, sourcePeerId: "fake" })).toEqual(delegate);
  });
});

describe("授权、路径和树", () => {
  it("只读仅查询，协作与完全都不能管理目标，项目只能收紧", () => {
    expect(effectivePeerAccess("read-only", "full")).toBe("read-only");
    expect(effectivePeerAccess("full", "collaborate")).toBe("collaborate");
    expect(effectivePeerAccess("collaborate", "full")).toBe("collaborate");
    for (const access of ["read-only", "collaborate", "full"] as const) {
      expect(canUsePeerCommand(access, command("SetPeerGrant"))).toBe(false);
      expect(canUsePeerCommand(access, command("Delegate"))).toBe(false);
      expect(canUsePeerCommand(access, command("WatchRemoteDelegation"))).toBe(true);
      expect(canUsePeerCommand(access, { ...command("ResolveDelegationTarget"), fetch: false })).toBe(true);
      for (const type of ["AcceptRemoteDelegation", "CancelRemoteDelegation", "ResolveDelegationTarget"] as const) {
        expect(canUsePeerCommand(access, command(type))).toBe(access !== "read-only");
      }
    }
    const pi = { ...command("AcceptRemoteDelegation"), config: { permissionMode: "full-access" as const } };
    expect(canUsePeerCommand("collaborate", pi)).toBe(false);
    expect(canUsePeerCommand("full", pi)).toBe(false);
    expect(canUsePeerCommand("full", { ...pi, parentContext: { ...pi.parentContext, permissionMode: "full-access" } })).toBe(true);
    const grant = command("SetPeerGrant");
    const future = { projectId: "p", access: "future" };
    expect(decodeCommand({ ...grant, projectOverrides: [future] })).toBeUndefined();
    expect(response({ ...result("PeerGrant"), projectOverrides: [future] })).toBeUndefined();
    expect(() => decodeCommand({ ...grant, projectOverrides: Array(2).fill(grant.projectOverrides![0]) })).toThrow();
  });

  it("四者取低，协作拒绝 Pi、无人值守和不明原生权限，完全仍受父限制", () => {
    const modes = ["approval-required", "auto-accept-edits", "auto", "full-access"] as const;
    for (const access of ["read-only", "collaborate", "full"] as const) {
      for (const [i, parent] of modes.entries()) for (const [j, target] of modes.entries()) {
        const allowed = access !== "read-only" && j <= i && (access === "full" || j < 3);
        expect(!remotePermissionError(access, parent, target, false)).toBe(allowed);
      }
    }
    expect(remotePermissionError("collaborate", "auto", "auto", true)).toMatchObject({ code: "PermissionDenied" });
    expect(remotePermissionError("collaborate", "full-access", "runtime-default", false)).toBeDefined();
    expect(remotePermissionError("full", "runtime-default", "auto", false)).toBeDefined();
    expect(remotePermissionError("full", "full-access", "runtime-default", false)).toBeUndefined();
  });

  it("同名跨设备可用，本机回环、第六层、派回来源或转派第三机均拒绝", () => {
    const a = { deviceId: "a", sessionId: "same" };
    const b = { ...a, deviceId: "b" };
    expect(remoteDelegationPathError([a], true, "b", "same")).toBeUndefined();
    expect(remoteDelegationPathError([a, b], true, "b", "same")?.code).toBe("DelegationCycle");
    for (const device of ["a", "c"]) {
      expect(remoteDelegationPathError([a, b], true, device)?.code).toBe("PermissionDenied");
    }
    const path = [a, b, ...["2", "3", "4", "5"].map(sessionId => ({ ...b, sessionId }))];
    expect(remoteDelegationPathError(path.slice(0, 5), true, "b")).toBeUndefined();
    expect(remoteDelegationPathError(path, true, "b")?.code).toBe("DelegationDepthExceeded");
    expect(remoteDelegationPathError([a], false, "b")?.code).toBe("DelegationNotAllowed");
    const tree = result("DelegationTree");
    const [child, anchor] = tree.delegations;
    expect(decodeEntity(anchor)).toEqual(anchor);
    expect(response(tree)).toMatchObject({ result: tree });
    for (const change of [{ deviceId: "c" }, { parentDeviceId: "a" }, { childSessionId: "same" }, { depth: 4 }]) {
      const bad = { ...child, ...change };
      expect(() => response({ ...tree, delegations: [anchor, bad] })).toThrow(TypeError);
      expect(() => response({ ...result("RemoteDelegationSubtree"), delegations: [bad] })).toThrow(TypeError);
    }
    expect(() => response({ ...tree, delegations: [child, { ...anchor, canDelegate: false }] })).toThrow();
  });
});

describe("跨机逐轮确认", () => {
  const receipts = log<Message>("exchanges/peers-replay").flatMap(frame =>
    frame.type === "PeerStreamData" && frame.event.type === "RemoteReceipt" ? [frame.event] : []);
  const [, first, part, last] = receipts;

  it("乱序时先补齐，重连只推进完整 revision，丢 ACK 后重发不重复通知", () => {
    let revision = 0;
    let head: (RemoteReceipt & { nextSeq?: number }) | undefined;
    const delivered: string[] = [];
    const order = receipts.map(frame => {
      const action = remoteReceiptOrder(revision, frame.revision);
      if (action !== "next") return action;
      head = head ? appendRemoteReceipt(head, frame) : frame;
      if (head.receipt?.partial) return "partial";
      delivered.push(head.receipt!.text);
      revision = head.revision;
      head = undefined;
      return action;
    });
    expect(order).toEqual(["gap", "partial", "partial", "next", "next", "duplicate"]);
    expect(delivered).toEqual(["A中文", "B"]);
    expect(revision).toBe(2);
  });

  it("超过 1 MiB 时复用 partial 与 ItemDelta，逐帧在上限内", () => {
    const text = "测".repeat(200_000);
    const start = { ...first, receipt: { ...first.receipt!, text } };
    const end = { ...part, delta: { ...part.delta!, delta: text, endStatus: "completed" as const } };
    const complete = appendRemoteReceipt(start, end);
    expect(complete.receipt).not.toHaveProperty("partial");
    expect(complete.receipt?.text).toBe(text + text);
    const bytes = (frame: RemoteReceipt) => new TextEncoder().encode(JSON.stringify(stream(frame))).length;
    expect(bytes(complete)).toBeGreaterThan(MAX_FRAME_BYTES);
    expect(bytes(start)).toBeLessThan(MAX_FRAME_BYTES);
    expect(bytes(end)).toBeLessThan(MAX_FRAME_BYTES);
  });

  it("拒绝漏片、跨键、串轮、错状态、冒充上级送达或错误条目", () => {
    expect(() => appendRemoteReceipt(first, last)).toThrow();
    for (const change of [{ revision: 2 }, { changeSeq: 2 }, { turnId: "other" },
      { key: { ...part.key, delegationId: "other" } }, { delta: { ...part.delta!, endStatus: "failed" as const } }]) {
      expect(() => appendRemoteReceipt(first, { ...part, ...change })).toThrow();
    }
    expect(() => stream({ ...part, delta: { ...part.delta!, itemId: "other" } })).toThrow();
    expect(() => stream({ ...first, receipt: { ...first.receipt!, deliveredToTurnId: "bad" } })).toThrow();
    const { receipt, ...none } = first;
    expect(stream(none)).toMatchObject({ event: none });
    expect(() => checkRemoteReceipt(none, "none")).not.toThrow();
    expect(() => checkRemoteReceipt(none, "steer")).toThrow();
    expect(() => checkRemoteReceipt(first, "none")).toThrow();
  });
});
