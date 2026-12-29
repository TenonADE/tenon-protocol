import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEvent, decodeItem, negotiatePeerFeatures } from "../src/index.js";
import { checkPluginRpcResult } from "../src/plugin-rpc.js";
import { exchange, log } from "./fixtures.js";

it("用量历史和更换上下文分别协商，不向对端开放", () => {
  exchange("context");
  const both = { usageHistory: true, contextRefresh: true };
  expect(negotiatePeerFeatures(both, both)).toMatchObject(both);
  expect(negotiatePeerFeatures(both, {})).toMatchObject({ usageHistory: false, contextRefresh: false });
  expect(commandResultTypes).toMatchObject({ ListUsageRequests: "UsageRequestPage", SummarizeUsage: "UsageSummary", RefreshContext: "Ok",
    GetContextStatus: "ContextStatus", GetContextSettings: "ContextSettings", SetContextSettings: "ContextSettings" });
  for (const command of [{ type: "RefreshContext", sessionId: "s" }, { type: "ListUsageRequests" }, { type: "SummarizeUsage" },
    { type: "GetContextStatus", sessionId: "s" }, { type: "GetContextSettings" }] as const) {
    expect(decodeCommand(command)).toEqual(command);
    expect(canUsePeerCommand("full", command)).toBe(false);
  }
  for (const autoRefreshPercent of [49, 101, 65.5]) expect(() => decodeCommand({ type: "SetContextSettings", autoRefreshPercent })).toThrow();
  for (const limit of [0, 501]) expect(() => decodeCommand({ type: "ListUsageRequests", limit })).toThrow();
});

it("请求记录只有时间和输入必填，合计多次请求时才带次数", () => {
  const usage = (request: object) => ({ type: "UsageUpdated", sessionId: "s", seq: 1, runId: "r", inputTokens: 1, outputTokens: 1, request });
  for (const request of [{ at: 1, inputTokens: 0 }, { at: 1, inputTokens: 5, calls: 2 }, { at: 1, inputTokens: 5, subagent: true }]) {
    expect(decodeEvent(usage(request))).toEqual(usage(request));
  }
  for (const field of ["durationMs", "firstTokenMs"]) {
    const timed = (ms: number) => usage({ at: 1, inputTokens: 1, [field]: ms });
    for (const ms of [0, Number.MAX_SAFE_INTEGER]) expect(decodeEvent(timed(ms))).toEqual(timed(ms));
    for (const ms of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) expect(() => decodeEvent(timed(ms))).toThrow();
  }
  for (const request of [{ inputTokens: 1 }, { at: 1 }, { at: 1, inputTokens: 1, calls: 1 }]) expect(() => decodeEvent(usage(request))).toThrow();
});

it("更换失败必带原因，插件部分必带插件 ID", () => {
  expect(log("context-refresh").flatMap(e => e.type === "ItemAdded" && e.item.type === "contextRefresh" ? [e.item.status] : []))
    .toEqual(["failed", "completed"]);
  const item = { type: "contextRefresh", id: "c", status: "completed", trigger: "auto", sections: [], estimatedTokens: 0 };
  const section = { count: 0, omitted: 0, estimatedTokens: 0, text: "" };
  expect(decodeItem(item)).toEqual(item);
  expect(() => decodeItem({ ...item, status: "failed" })).toThrow();
  expect(() => decodeItem({ ...item, sections: [{ ...section, kind: "plugin" }] })).toThrow();
  const request = { jsonrpc: "2.0", id: 1, method: "context.collect", params: { sessionId: "s", maxTokens: 1 } } as const;
  expect(() => checkPluginRpcResult(request, { title: "x", entries: [1], omitted: 0, more: "" })).toThrow();
});
