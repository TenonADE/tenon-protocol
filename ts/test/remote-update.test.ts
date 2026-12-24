import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const start = { type: "StartUpdate", updateId: "u", component: "daemon", targetVersion: "0.2.0-alpha.5" };
const daemon = { version: "0.2.0-alpha.4+7ca6b8e217a6", install: "standalone" };
const record = { updateId: "u", component: "app", targetVersion: "0.2.0", updatedAt: 1 };
const response = (result: object) => ({ type: "Response", requestId: "r", result: { type: "UpdateStatus", daemon, ...result } });

it("远程更新要求双方都支持，旧端缺少能力时连接照常", () => {
  const feature = { remoteUpdate: true };
  expect(negotiatePeerFeatures(feature, feature).remoteUpdate).toBe(true);
  for (const old of [undefined, {}, { sessionManagement: true }]) {
    expect(negotiatePeerFeatures(feature, old).remoteUpdate).toBe(false);
    expect(negotiatePeerFeatures(old, feature).remoteUpdate).toBe(false);
  }
  const current = { ...feature, sessionManagement: true };
  expect(negotiatePeerFeatures(current, { sessionManagement: true })).toMatchObject({ sessionManagement: true, remoteUpdate: false });
});

it("查询和开始返回同一种状态，委派来源在任何档位都不能使用", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("remote-update")) {
    if (frame.type === "Request") {
      expect(decodeCommand(frame.command)).toStrictEqual(frame.command);
      for (const access of ["read-only", "collaborate", "full"] as const) {
        expect(canUsePeerCommand(access, frame.command)).toBe(false);
      }
      expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
});

it("忽略请求里夹带的地址、校验值和文件", () => {
  const extra = { url: "https://example.com/x.zip", sha256: "0".repeat(64), file: "AAAA", repository: "a/b" };
  expect(decodeCommand({ ...start, ...extra })).toStrictEqual(start);
  expect(decodeCommand({ type: "GetUpdateStatus", ...extra })).toStrictEqual({ type: "GetUpdateStatus" });
});

it("开始更新必须指明 ID、组件和发布版本", () => {
  for (const targetVersion of ["0.2.0", "10.20.30", "0.2.0-beta.12"]) {
    expect(decodeCommand({ ...start, targetVersion })).toStrictEqual({ ...start, targetVersion });
  }
  for (const targetVersion of [undefined, "", 1, "latest", "v0.2.0", "0.2", "0.2.0+abc", "0.2.0-", "0.2.0-a..b", "0.2.0/../x",
    "0.2.0-a/b", "0.2.0?x=1", "0.2.0\n", " 0.2.0", "https://example.com/x.zip", `0.2.0-${"a".repeat(64)}`]) {
    expect(() => decodeCommand({ ...start, targetVersion })).toThrow();
  }
  for (const change of [{ updateId: undefined }, { updateId: "" }, { component: undefined }, { component: 1 }, { interruptTasks: "yes" }]) {
    expect(() => decodeCommand({ ...start, ...change })).toThrow();
  }
  expect(() => decodeCommand({ type: "GetUpdateStatus", updateId: "" })).toThrow();
  expect(decodeCommand({ ...start, component: "relay" })).toBeUndefined();
});

it("更新记录进行中只有阶段，结束后只有结果", () => {
  for (const phase of ["downloading", "installing", "restarting"]) {
    const message = response({ update: { ...record, phase } });
    expect(decodeMessage(message)).toStrictEqual(message);
  }
  for (const result of ["succeeded", "upToDate", "busy", "downloadFailed", "verificationFailed", "rolledBack", "confirmationRequired", "failed"]) {
    const message = response({ app: { version: "0.2.0", running: true }, update: { ...record, result, message: "detail" } });
    expect(decodeMessage(message)).toStrictEqual(message);
  }
  for (const change of [{}, { phase: "installing", result: "failed" }, { phase: "downloading", downloadedBytes: -1 },
    { result: "failed", updatedAt: undefined }, { result: "failed", message: "" }]) {
    expect(() => decodeMessage(response({ update: { ...record, ...change } }))).toThrow();
  }
  for (const change of [{ daemon: undefined }, { daemon: {} }, { app: { version: "0.2.0" } }, { app: { version: "", running: true } }]) {
    expect(() => decodeMessage(response(change))).toThrow();
  }
});

it("不认识的原因码保留，不认识的结果使整条响应被丢弃", () => {
  const blocked = response({ daemon: { ...daemon, blockedReason: "futureReason" } });
  expect(decodeMessage(blocked)).toStrictEqual(blocked);
  expect(decodeMessage(response({ update: { ...record, result: "future" } }))).toBeUndefined();
});
