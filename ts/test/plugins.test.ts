import { describe, expect, it } from "vitest";
import manifest from "../../fixtures/valid/plugin-manifest.json" with { type: "json" };
import badManifests from "../../fixtures/invalid/plugin-manifests.json" with { type: "json" };
import badRpc from "../../fixtures/invalid/plugin-rpc.json" with { type: "json" };
import invalid from "../../fixtures/invalid/plugins.json" with { type: "json" };
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage, negotiatePeerFeatures,
} from "../src/index.js";
import { decodePluginManifest } from "../src/plugin-manifest.js";
import { checkPluginRpcResult, decodePluginRpc, type PluginRpcId, type PluginRpcRequest } from "../src/plugin-rpc.js";
import { exchange, log } from "./fixtures.js";

describe("静态清单", () => {
  it("保留完整工具定义及动作字段，未声明重启和贡献时不填默认值", () => {
    expect(decodePluginManifest(manifest)).toStrictEqual(manifest);
    const { restart, ...base } = manifest;
    const minimal = { ...base, contributes: {} };
    expect(decodePluginManifest(minimal)).toStrictEqual(minimal);
    const tool = manifest.contributes.session.tools[0];
    expect(Math.ceil([...JSON.stringify(tool)].length / 4)).toBe(46);
  });

  it.each(badManifests)("安装和预览均拒绝损坏的清单或未知权限 %#", input => {
    expect(() => decodePluginManifest(input)).toThrow(TypeError);
    const result = { type: "PluginPreview", manifest: input, digest: "digest", estimatedTokens: 0 };
    expect(() => decodeMessage({ type: "Response", requestId: "preview", result })).toThrow(TypeError);
  });
});

describe("stdio JSON-RPC 2.0", () => {
  it("双向调用按 id 核对结果，审批可跨轮次等待或撤销", () => {
    const pending = new Map<PluginRpcId, PluginRpcRequest>();
    for (const frame of log<unknown>("exchanges/plugin-rpc")) {
      const message = decodePluginRpc(frame);
      expect(message).toStrictEqual(frame);
      if ("method" in message) {
        if ("id" in message) pending.set(message.id, message);
        if (message.method === "$/cancelRequest") {
          expect(pending.get(message.params.id)?.method).toBe("approval.review");
        }
      } else {
        const request = pending.get(message.id!);
        expect(request).toBeDefined();
        if ("result" in message) checkPluginRpcResult(request!, message.result);
        pending.delete(message.id!);
      }
    }
    expect(pending.size).toBe(0);
  });

  it.each(badRpc)("拒绝非法方法、目标、代批和回复 %#", frame => {
    expect(() => decodePluginRpc(frame)).toThrow(TypeError);
  });

  it("审批只能回复允许一次或交人，不能用其他方法的结果夹带决定", () => {
    const request = log<PluginRpcRequest>("exchanges/plugin-rpc").find(frame => frame.method === "approval.review")!;
    for (const result of [null, { type: "PluginToolResult", text: "ok", decision: "allowAlways" }, { decision: "deny" }]) {
      expect(() => checkPluginRpcResult(request, result)).toThrow(TypeError);
    }
  });
});

describe("v4 插件扩展", () => {
  it("按连接协商，缺省关闭，不向其他 daemon 开放插件管理命令", () => {
    expect(negotiatePeerFeatures({ plugins: true }, { plugins: true }).plugins).toBe(true);
    expect(negotiatePeerFeatures({ plugins: true }).plugins).toBe(false);
    expect(negotiatePeerFeatures({ plugins: false }, { plugins: true }).plugins).toBe(false);
    for (const name of ["plugins", "plugin-tool"]) {
      const expected = new Map<string, string>();
      for (const frame of exchange(name)) {
        if (frame.type === "Request") {
          expect(decodeCommand(frame.command)).toStrictEqual(frame.command);
          expect(canUsePeerCommand("full", frame.command)).toBe(false);
          expected.set(frame.requestId, commandResultTypes[frame.command.type]);
        }
        if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
      }
    }
    for (const type of ["initialize", "host.sendMessage", "approval.review", "PluginManifest"]) {
      expect(decodeCommand({ type })).toBeUndefined();
    }
  });

  it.each(invalid)("拒绝无效绑定、动作、工具、审批记录和唤醒来源 %#", frame => {
    expect(() => decodeMessage(frame)).toThrow(TypeError);
  });

  it("插件目录不允许重名，推送的更新必须对应同一插件", () => {
    const plugin = { type: "PluginInfo", manifest, enabled: true, peer: false, status: "running" };
    const result = { type: "PluginList", plugins: [plugin, plugin] };
    expect(() => decodeMessage({ type: "Response", requestId: "list", result })).toThrow(TypeError);
    expect(() => decodeMessage({ type: "PluginUpdated", pluginId: "other", plugin })).toThrow(TypeError);
  });

  it("工具调用只取 Hello 绑定的上下文，原样保留工具自己的参数", () => {
    const call = { type: "CallPluginTool", name: "probe_echo", arguments: { type: "raw", input: [null, { x: 1 }] } };
    expect(decodeCommand({ ...call, sessionId: "other", runId: "other" })).toStrictEqual(call);
  });

  it("会话绑定唯一，唤醒轮保留插件来源和错误分类", () => {
    const [created, , started, , ended] = log("plugin-wake");
    if (created.type !== "SessionCreated" || started.type !== "TurnStarted" || ended.type !== "TurnEnded") {
      throw new Error("缺少唤醒轮次");
    }
    const binding = created.session.plugins![0];
    expect(() => decodeEntity({ ...created.session, plugins: [binding, binding] })).toThrow(TypeError);
    const turn = { ...started.turn, status: ended.status, error: ended.error };
    expect(decodeEntity(turn)).toStrictEqual(turn);
    expect(() => decodeEntity({ ...turn, origin: { kind: "user" } })).toThrow(TypeError);
  });
});
