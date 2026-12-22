import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("改名、置顶、归档和添加项目，结果类型与命令对应", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("session-management")) {
    if (frame.type === "Request") expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
  const feature = { sessionManagement: true };
  expect(negotiatePeerFeatures(feature, feature).sessionManagement).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionManagement).toBe(false);
  expect(canUsePeerCommand("full", { type: "UpdateSession", sessionId: "s", archived: true })).toBe(false);
  expect(canUsePeerCommand("full", { type: "AddProject", path: "/work" })).toBe(false);
});

it("UpdateSession 至少改一项，标题不能空白或过长", () => {
  const base = { type: "UpdateSession", sessionId: "s" };
  expect(() => decodeCommand(base)).toThrow();
  for (const title of ["", "  ", "a".repeat(201)]) expect(() => decodeCommand({ ...base, title })).toThrow();
  for (const change of [{ title: "a" }, { archived: false }, { pinned: true }]) {
    expect(decodeCommand({ ...base, ...change })).toEqual({ ...base, ...change });
  }
});

it("跳过陌生列表的变化通知", () => {
  expect(decodeMessage({ type: "ListChanged", list: "projects" })).toBeDefined();
  expect(decodeMessage({ type: "ListChanged", list: "labels" })).toBeUndefined();
});
