import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const update = { type: "UpdateSession", sessionId: "s" };
const group = { id: "g", name: "登录改版" };

it("置顶、稍后提醒和分组，结果类型与命令对应，委派来源不能使用", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("session-organization")) {
    if (frame.type === "Request") {
      expected.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
  const feature = { sessionOrganization: true };
  expect(negotiatePeerFeatures(feature, feature).sessionOrganization).toBe(true);
  expect(negotiatePeerFeatures(feature, { sessionManagement: true }).sessionOrganization).toBe(false);
});

it("各项可以单独设置和清除，pin 和 pinned 不能同时传", () => {
  for (const change of [{ pin: "device" }, { pin: null }, { snoozedUntil: 1 }, { snoozedUntil: null }, { group }, { group: null }]) {
    expect(decodeCommand({ ...update, ...change })).toStrictEqual({ ...update, ...change });
  }
  for (const wrong of [{ pin: "global", pinned: true }, { snoozedUntil: 0.5 }, { snoozedUntil: -1 }, { group: { id: "g" } },
    { group: { ...group, id: "" } }, { group: { ...group, name: " " } }]) {
    expect(() => decodeCommand({ ...update, ...wrong })).toThrow();
  }
  expect(decodeCommand({ ...update, pin: "future" })).toBeUndefined();
});

it("解散分组必须明确传 null", () => {
  const command = { type: "UpdateGroup", list: "sessions", groupId: "g" };
  expect(() => decodeCommand(command)).toThrow();
  for (const name of [null, "新名字"]) expect(decodeCommand({ ...command, name })).toStrictEqual({ ...command, name });
});

it("旧数据只有 pinned，仍能读取", () => {
  const session = { type: "Session", id: "s", projectId: "p", runtimeId: "r", kind: "main", readOnly: false, canDelegate: true, config: {}, pinned: true };
  expect(decodeEntity(session)).toStrictEqual(session);
});
