import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("新建工作树需要协商和明确的项目，分支可省略", () => {
  const feature = { sessionWorktree: true };
  expect(negotiatePeerFeatures(feature, feature).sessionWorktree).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionWorktree).toBe(false);
  expect(negotiatePeerFeatures({}, feature).sessionWorktree).toBe(false);
  for (const frame of exchange("session-worktree")) {
    if (frame.type !== "Request") continue;
    expect(canUsePeerCommand(frame.command)).toBe(false);
    expect(commandResultTypes[frame.command.type]).toBe(frame.requestId === "list" ? "ListWorktreeBranchesResult" : "Session");
  }
  const create = { type: "CreateSession", runtimeId: "r", worktree: {} };
  expect(() => decodeCommand(create)).toThrow();
  expect(() => decodeCommand({ ...create, projectId: "p", worktree: { branchName: "" } })).toThrow();
});

it("改名、置顶、归档和添加项目，结果类型与命令对应", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("session-management")) {
    if (frame.type === "Request") expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
  const feature = { sessionManagement: true };
  expect(negotiatePeerFeatures(feature, feature).sessionManagement).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionManagement).toBe(false);
  expect(canUsePeerCommand({ type: "UpdateSession", sessionId: "s", archived: true })).toBe(false);
  expect(canUsePeerCommand({ type: "AddProject", path: "/work" })).toBe(false);
});

it("导入要求双方协商，列表可同时返回成功项和失败的 Runtime", () => {
  const feature = { sessionImport: true };
  expect(negotiatePeerFeatures(feature, feature).sessionImport).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionImport).toBe(false);
  for (const frame of exchange("session-import")) {
    if (frame.type === "Request") {
      expect(commandResultTypes[frame.command.type]).toBe(frame.requestId === "list" ? "ListImportableSessionsResult" : "Session");
      expect(canUsePeerCommand(frame.command)).toBe(false);
    }
  }
  expect(() => decodeCommand({ type: "ImportSession", projectId: "p", runtimeId: "r" })).toThrow();
});

it("UpdateSession 至少改一项，标题不能空白或过长", () => {
  const base = { type: "UpdateSession", sessionId: "s" };
  expect(() => decodeCommand(base)).toThrow();
  expect(() => decodeCommand({ ...base, archived: false, stopBackground: true })).toThrow();
  expect(() => decodeCommand({ ...base, stopBackground: true })).toThrow();
  for (const title of ["", "  ", "a".repeat(201)]) expect(() => decodeCommand({ ...base, title })).toThrow();
  for (const change of [{ title: "a" }, { archived: false }, { pinned: true }]) {
    expect(decodeCommand({ ...base, ...change })).toEqual({ ...base, ...change });
  }
});

it("已读同步按连接取交集，写入只接受正安全整数或 null", () => {
  const feature = { readSync: true };
  expect(negotiatePeerFeatures(feature, feature).readSync).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).readSync).toBe(false);
  expect(negotiatePeerFeatures({}, feature).readSync).toBe(false);
  const base = { type: "UpdateSession", sessionId: "s" };
  for (const readSeq of [1, Number.MAX_SAFE_INTEGER, null]) {
    expect(decodeCommand({ ...base, readSeq })).toEqual({ ...base, readSeq });
  }
  for (const readSeq of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, "1"]) {
    expect(() => decodeCommand({ ...base, readSeq })).toThrow();
  }
});

it("活动摘要随列表和推送给出，要求双方都支持，读不懂的状态只跳过这一条", () => {
  const frames = exchange("session-activity");
  const [list] = frames.flatMap(frame => frame.type === "Response" && frame.result.type === "ListSessionsResult" ? [frame] : []);
  if (list?.result.type !== "ListSessionsResult") throw new Error("Expected list");
  const { sessions, activities } = list.result;
  expect(activities!.map(a => a.sessionId)).toEqual(sessions.map(s => s.id));
  expect(activities![1]).not.toHaveProperty("status");
  const future = { ...activities![0], status: "paused" };
  expect(decodeMessage({ ...list, result: { ...list.result, activities: [future, activities![1]] } }))
    .toMatchObject({ result: { sessions, activities: [activities![1]] } });
  expect(decodeMessage({ type: "ActivityUpdated", activity: future })).toBeUndefined();
  expect(() => decodeMessage({ type: "ActivityUpdated", activity: { sessionId: "s", waitingCount: -1 } })).toThrow(TypeError);

  const feature = { sessionActivity: true };
  expect(negotiatePeerFeatures(feature, feature).sessionActivity).toBe(true);
  expect(negotiatePeerFeatures(feature, { sessionManagement: true }).sessionActivity).toBe(false);
});

it("按需订阅的摘要和实时提示分别校验，旧端不启用", () => {
  const supported = { sessionOverview: true };
  expect(negotiatePeerFeatures(supported, supported).sessionOverview).toBe(true);
  expect(negotiatePeerFeatures(supported, { sessionActivity: true }).sessionOverview).toBe(false);
  const updates = exchange("session-activity").filter(frame => frame.type === "ActivityUpdated");
  expect(updates[0]?.notices?.map(n => n.itemId)).toEqual(["ask1", "ask2"]);
  expect(updates.at(-1)?.activity).toMatchObject({ cacheTtlSeconds: 300, requestModel: "model" });
  expect(() => decodeMessage({ ...updates[0], notices: [{ seq: 0 }] })).toThrow();
});

it("跳过陌生列表的变化通知", () => {
  expect(decodeMessage({ type: "ListChanged", list: "projects" })).toBeDefined();
  expect(decodeMessage({ type: "ListChanged", list: "labels" })).toBeUndefined();
});

it("后台任务兼容旧会话，单项停止须双方支持", () => {
  const feature = { backgroundTasks: true };
  expect(negotiatePeerFeatures(feature, feature).backgroundTasks).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).backgroundTasks).toBe(false);
  const command = { type: "StopBackgroundTask", sessionId: "s", taskId: "a" } as const;
  expect(decodeCommand(command)).toEqual(command);
  expect(commandResultTypes[command.type]).toBe("Ok");
  expect(canUsePeerCommand(command)).toBe(false);
  expect(() => decodeCommand({ ...command, taskId: "" })).toThrow();
  const old = { type: "Session", id: "s", projectId: "p", runtimeId: "r", title: "T", kind: "main",
    readOnly: false, canDelegate: true, config: {}, background: true };
  const task = { id: "a", name: "sleep", kind: "command", startedAt: 1, stoppable: true };
  for (const result of [old, { ...old, backgroundTasks: [task] }]) {
    const frame = { type: "Response", requestId: "q", result };
    expect(decodeMessage(frame)).toEqual(frame);
  }
});

it("DeleteSession 要求协商 sessionDeletion，返回 SessionDeleted 并推送 SessionsDeleted", () => {
  const feature = { sessionDeletion: true };
  expect(negotiatePeerFeatures(feature, feature).sessionDeletion).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionDeletion).toBe(false);
  const command = { type: "DeleteSession", sessionId: "domo-1" } as const;
  expect(decodeCommand(command)).toEqual(command);
  expect(commandResultTypes[command.type]).toBe("SessionDeleted");
  expect(canUsePeerCommand("full", command)).toBe(false);
  expect(() => decodeCommand({ type: "DeleteSession", sessionId: "" })).toThrow();
  const response = { type: "Response", requestId: "d1", result: { type: "SessionDeleted", sessionIds: ["domo-1", "topic-1"] } };
  expect(decodeMessage(response)).toEqual(response);
  expect(() => decodeMessage({ type: "Response", requestId: "d1", result: { type: "SessionDeleted", sessionIds: [] } })).toThrow();
  const notice = { type: "SessionsDeleted", sessionIds: ["domo-1", "topic-1"] };
  expect(decodeMessage(notice)).toEqual(notice);
  expect(() => decodeMessage({ type: "SessionsDeleted", sessionIds: [] })).toThrow();
});
