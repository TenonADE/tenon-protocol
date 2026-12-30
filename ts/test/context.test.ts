import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEvent, decodeItem, negotiatePeerFeatures } from "../src/index.js";
import { checkPluginRpcResult } from "../src/plugin-rpc.js";
import { recentSamples, totalOf, waitMs } from "../src/usage.js";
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
    expect(canUsePeerCommand(command)).toBe(false);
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

it("首字和生成独立取样，先过滤再截最近 12 次，子 Agent 仅计消耗", () => {
  const row = (at: number, ms?: number, child = false) => ({ sessionId: "s", runId: "r", runtimeId: "a",
    request: { at, inputTokens: 1, outputTokens: 100, firstTokenMs: at, durationMs: ms, subagent: child } });
  const records = [row(40, 40), row(30, 530, true), row(20, 120), row(10, 510), row(5)];
  expect(waitMs({ firstTokenMs: 30, calls: 2 })).toBeUndefined();
  expect(totalOf(records)).toMatchObject({ requests: 5, input: 5, output: 500, firstTokenMs: 10,
    speed: 200, subagentRequests: 1, timedRequests: 1, waitRequests: 3 });
  expect(recentSamples(records).map(r => r.request.at)).toEqual([20, 10, 5]);
  const many = [...records, ...Array.from({ length: 20 }, (_, i) => row(100 + i, 1200))];
  expect(recentSamples(many).at(-1)!.request.at).toBe(108);
  expect(totalOf([row(3), row(4)])!.firstTokenMs).toBe(3.5);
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
