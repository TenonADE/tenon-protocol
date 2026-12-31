import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const update = { type: "UpdateSession", sessionId: "s" };
const group = { id: "g", name: "登录改版" };

it("置顶、稍后提醒和分组，结果类型与命令对应，委派来源不能使用", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("session-organization")) {
    if (frame.type === "Request") {
      expected.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand(frame.command)).toBe(false);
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

it("项目分组和对话分组一样带改名时间", () => {
  const group = { id: "g", name: "Tenon" };
  const project = { type: "Project", id: "p", deviceId: "d", name: "p", path: "/p" };
  expect(decodeEntity({ ...project, group: { ...group, updatedAt: 1 } })).toStrictEqual({ ...project, group: { ...group, updatedAt: 1 } });
  expect(() => decodeEntity({ ...project, group })).toThrow();
});

it("头像可以是内置形象或图片，列表只带图片的内容标识", () => {
  const types = new Map<string, string>();
  for (const frame of exchange("super-agent-avatar")) {
    if (frame.type === "Request") {
      types.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand(frame.command)).toBe(false);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(types.get(frame.requestId));
  }
  const set = (avatar: unknown) => decodeCommand({ type: "SetSuperAgentSettings", sessionId: "s", avatar });
  // 不认识的形象名照样接受，以后增加形象不用改协议。
  expect(set({ type: "builtin", name: "not-yet-known" })).toBeDefined();
  for (const wrong of [{ type: "builtin", name: "../x" }, { type: "builtin", name: "fox", color: "#fff" }, { type: "image", data: "<svg>" }, { type: "image" }]) {
    expect(() => set(wrong)).toThrow();
  }
});

it("Domo 活动摘要保留最近用户发言时间，回复和失败不推进", () => {
  const frames = exchange("super-agent-avatar");
  const list = frames.flatMap(f => f.type === "Response" && f.result.type === "ListSessionsResult" ? f.result.activities ?? [] : []);
  expect(list[0]?.lastUserMessageAt).toBe(900);
  expect(frames.flatMap(f => f.type === "ActivityUpdated" ? [f.activity.lastUserMessageAt] : [])).toEqual([2000, 2000, 2000, 2000, 2000]);
  expect(() => decodeMessage({ type: "ActivityUpdated", activity: { sessionId: "root", waitingCount: 0, lastUserMessageAt: -1 } })).toThrow();
});

it("总管等用户处理时，短文字是要决定的事，处理完或出错后换掉", () => {
  const texts = exchange("super-agent-avatar").flatMap(frame => frame.type === "ActivityUpdated" ? [[frame.activity.waitingCount, frame.activity.text]] : []);
  expect(texts).toEqual([[0, undefined], [0, "git log --oneline -5"], [0, "我先核对安装包签名。"], [1, "git push origin release"], [0, "Weekly limit reached"]]);
  const activity = { sessionId: "root", waitingCount: 1 };
  expect(decodeMessage({ type: "ActivityUpdated", activity: { ...activity, text: "x".repeat(120) } })).toBeDefined();
  for (const text of ["", "x".repeat(121)]) expect(() => decodeMessage({ type: "ActivityUpdated", activity: { ...activity, text } })).toThrow();
});

it("派任务按名字指定分组，独立协商，对端能查询分组", () => {
  const commands = exchange("delegation-group").flatMap(frame => frame.type === "Request" ? [frame.command] : []);
  expect(commands.filter(command => canUsePeerCommand(command)).map(command => command.type)).toEqual(["ListPeerGroups"]);
  const groups = exchange("delegation-group").flatMap(frame => frame.type === "Response" && frame.result.type === "PeerGroups" ? [frame.result] : [])[0]!;
  expect(groups.repositories).toEqual([{ projectIds: ["/srv/api", "/srv/api-login"] }]);
  const { repositories: _, ...without } = groups;
  expect(decodeMessage({ type: "Response", requestId: "groups", result: without })).toBeDefined();
  const feature = { delegationGroups: true };
  expect(negotiatePeerFeatures(feature, feature).delegationGroups).toBe(true);
  expect(negotiatePeerFeatures(feature, { sessionOrganization: true }).delegationGroups).toBe(false);
  for (const group of ["", " ", "x".repeat(201)]) expect(() => decodeCommand({ ...commands[0], group })).toThrow();
});
