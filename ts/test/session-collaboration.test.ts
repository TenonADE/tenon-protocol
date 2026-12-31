import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, higherPermission, negotiatePeerFeatures } from "../src/index.js";
import { decodePluginRpc } from "../src/plugin-rpc.js";
import { exchange } from "./fixtures.js";

it("多项目绑定、会话引用和用户授权按 v4 协商", () => {
  exchange("session-collaboration");
  const feature = { sessionCollaboration: true };
  expect(negotiatePeerFeatures(feature, feature).sessionCollaboration).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionCollaboration).toBe(false);
  for (const decision of ["allowOnce", "allowSession", "deny"] as const) {
    const command = { type: "DecideDelegation", decision, sessionId: "s", delegationId: "d" } as const;
    expect(decodeCommand(command)).toEqual(command);
    expect(commandResultTypes[command.type]).toBe("Delegation");
    expect(canUsePeerCommand(command)).toBe(false);
  }
  const command = { type: "Delegate", sessionId: "s", delegationId: "d", canDelegate: false, task: "q", targetRuntimeId: "pi" };
  expect(decodeCommand({ ...command, authorizedMode: "full-access", permissionRequest: {} })).toEqual(command);
  expect(decodeCommand({ ...command, worktree: true })).toEqual({ ...command, worktree: true });
  expect(() => decodeCommand({ ...command, worktree: "true" })).toThrow();
  expect(() => decodeCommand({ ...command, sourceProjectId: "p" })).toThrow();
  for (const projectIds of [[], ["a", "a"]]) {
    expect(() => decodeCommand({ type: "CreateSession", runtimeId: "r", plugins: [{ pluginId: "c", projectIds }] })).toThrow();
  }
  expect(higherPermission("auto", "full-access")).toBe(true);
  expect(higherPermission("auto", "auto")).toBe(false);
  expect(higherPermission("full-access", "auto")).toBe(false);
});

it("引用是用户输入的结构化字段，来源只能由宿主写入", () => {
  const cmd = { type: "SendTurn", sessionId: "a", text: "why?", references: ["b", "c"] };
  expect(decodeCommand({ ...cmd, replyFrom: "x" })).toEqual(cmd);
  const steer = { ...cmd, type: "SteerTurn", turnId: "t", remoteReferences: [{ peerId: "NOQtSvXvlKB6OoQgG4idTNGnQ8snsRtqEEOKj-uOWEc", sessionId: "d" }] };
  expect(decodeCommand(steer)).toEqual(steer);
  expect(negotiatePeerFeatures({ steerReferences: true }, { steerReferences: true }).steerReferences).toBe(true);
  expect(negotiatePeerFeatures({ steerReferences: true }, {}).steerReferences).toBe(false);
  for (const references of [[], ["a"], ["b", "b"]]) {
    for (const command of [cmd, steer]) expect(() => decodeCommand({ ...command, references })).toThrow();
  }
  const item = { type: "userMessage", id: "i", turnId: "t", status: "completed", text: "answer", replyFrom: "a" };
  expect(decodeItem(item)).toEqual(item);
  for (const command of [{ type: "ReadReference", sessionId: "b" }, { type: "SendSessionMessage", sessionId: "b", text: "Hi" }]) {
    expect(decodeCommand(command)).toEqual(command);
  }
});

it("本机引用标题按 ID 保存在消息上，兼容只传 ID 的客户端，标题不能增加引用", () => {
  const ref = { text: "继续 @标题 A", references: ["a"], referenceTitles: { a: "标题 A" } };
  const send = { type: "SendTurn", sessionId: "s", ...ref };
  const steer = { ...send, type: "SteerTurn", turnId: "t" };
  const topic = { type: "OpenTopic", sessionId: "s", message: ref };
  for (const command of [send, steer, topic]) expect(decodeCommand(command)).toEqual(command);
  const item = { type: "userMessage", id: "i", turnId: "t", status: "completed", ...ref };
  expect(decodeItem(item)).toEqual(item);
  expect(() => decodeCommand({ ...send, referenceTitles: { other: "标题 B" } })).toThrow();
  expect(() => decodeCommand({ ...steer, referenceTitles: { a: "" } })).toThrow();
});

it("内置插件接收宿主提供的项目范围，原工具输入保持兼容", () => {
  const params = { sessionId: "s", projectRoot: "/work", arguments: {}, name: "memory_list" };
  const request = { jsonrpc: "2.0", id: 1, method: "tool.call", params };
  expect(decodePluginRpc(request)).toEqual(request);
  const scope = { projectId: "project", projectIds: ["project", "other"], coordinator: true };
  const scoped = { ...request, params: { ...params, scope } };
  expect(decodePluginRpc(scoped)).toEqual(scoped);
  expect(() => decodePluginRpc({ ...request, params: { ...params, scope: { ...scope, ownerId: "x" } } })).toThrow();
});

it("待授权和拒绝创建的委派都不能出现已启动的子会话", () => {
  const delegation = {
    type: "Delegation", id: "d", parentSessionId: "root", rootSessionId: "root", depth: 1, revision: 0,
    deviceId: "host", runtimeId: "pi", projectId: "work", state: "queued",
    permissionRequest: { harness: "pi", parentMode: "auto", requestedMode: "full-access" },
  };
  const item = { type: "delegation", id: "item", status: "pending", notification: "none", task: "review", delegation };
  expect(decodeItem(item)).toEqual(item);
  const started = { ...delegation, state: "running", childSessionId: "c" };
  for (const decision of [undefined, "deny"]) {
    expect(() => decodeItem({ ...item, status: "running", delegation: {
      ...started, permissionRequest: { ...delegation.permissionRequest, decision },
    } })).toThrow();
  }
});
