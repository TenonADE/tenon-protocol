import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { decodePluginManifest } from "../src/plugin-manifest.js";
import manifest from "../../fixtures/valid/plugin-manifest.json" with { type: "json" };
import { exchange } from "./fixtures.js";

it("桌面命令按连接协商，结果匹配，完全档的 daemon 也不能代用户调用", () => {
  const frames = exchange("desktop");
  const [hello, welcome] = frames;
  if (hello.type !== "Hello" || welcome.type !== "Welcome") throw new Error("缺少握手");
  const features = { lanControl: true, projectDirectories: true, assistSettings: true, instructionSettings: true, proxySettings: true, questionCards: true, questionBatches: true, inputSuggestions: true,
    inputCommands: true, fileSearch: true, messageSearch: true, projectRemoval: true, daemonControl: true, builtinPlugins: true,
    logManagement: true, logExport: true, displaySettings: true };
  expect(negotiatePeerFeatures(hello.features, welcome.features)).toMatchObject(features);
  for (const key of Object.keys(features)) {
    expect(negotiatePeerFeatures(features, { ...features, [key]: false })).toMatchObject({ [key]: false });
    expect(negotiatePeerFeatures(undefined, features)).toMatchObject({ [key]: false });
  }
  const expected = new Map<string, string>();
  for (const frame of frames) {
    if (frame.type === "Request") {
      expect(decodeCommand(frame.command)).toStrictEqual(frame.command);
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
      expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
});

it("正文搜索可指定对话，继续查找只接受非空的对话 ID", () => {
  const command = { type: "SearchMessages", query: "正文", limit: 10 };
  expect(decodeCommand(command)).toEqual(command);
  expect(() => decodeCommand({ ...command, sessionId: "" })).toThrow();
  const response = { type: "Response", requestId: "r", result: { type: "MessageMatches", matches: [], hasMore: false } };
  expect(decodeMessage(response)).toEqual(response);
  expect(() => decodeMessage({ ...response, result: { ...response.result, moreSessionIds: [""] } })).toThrow();
});

it("旧 v4 连接没有日志和显示设置能力，电脑和项目仍可省略图标", () => {
  const device = { type: "Device", id: "d", name: "mini" };
  const welcome = { type: "Welcome", versions: { min: 4, max: 4 }, version: 4, device, features: { sessionManagement: true } };
  expect(decodeMessage(welcome)).toStrictEqual(welcome);
  const current = { sessionManagement: true, logManagement: true, displaySettings: true };
  expect(negotiatePeerFeatures(current, welcome.features)).toMatchObject({
    sessionManagement: true, logManagement: false, displaySettings: false,
  });
  const project = { type: "Project", id: "p", name: "app", deviceId: "d", path: "/app" };
  const list = { type: "Response", requestId: "r", result: { type: "ListProjectsResult", projects: [project] } };
  expect(decodeMessage(list)).toStrictEqual(list);
  expect(decodeEntity({ ...project, futureIcon: { type: "image" } })).toStrictEqual(project);
});

it("读取日志独立协商，忽略时间范围，单帧严格限制压缩后的字节数", () => {
  const enabled = { logExport: true };
  expect(negotiatePeerFeatures(enabled, enabled).logExport).toBe(true);
  expect(negotiatePeerFeatures(enabled, { logManagement: true }).logExport).toBe(false);
  expect(decodeCommand({ type: "ReadLogs", hours: 48 })).toStrictEqual({ type: "ReadLogs" });
  const read = (data: string, truncated?: boolean) =>
    decodeMessage({ type: "Response", requestId: "r", result: { type: "LogData", data, truncated } });
  const limit = 512 * 1024;
  const data = Buffer.alloc(limit).toString("base64");
  expect(read(data, true)).toMatchObject({ result: { data, truncated: true } });
  expect(() => read(data)).toThrow();
  // 多一个字节与恰好到上限的编码长度相同，区别在末尾填充。
  for (const invalid of ["", "!!!", "AAA", Buffer.alloc(limit + 1).toString("base64"), data + "AAAA"]) {
    expect(() => read(invalid, false)).toThrow();
  }
});

it("测试日志只传开关，开启时必须返回到期时间，关闭时省略", () => {
  const command = { type: "SetTestLogging", enabled: true };
  expect(decodeCommand({ ...command, duration: 10 })).toStrictEqual(command);
  expect(() => decodeCommand({ type: "SetTestLogging" })).toThrow();
  expect(() => decodeCommand({ ...command, enabled: 1 })).toThrow();
  const status = { type: "LogStatus", testEnabled: false, sizeBytes: 0, writeStopped: false };
  const read = (changes: object) => decodeMessage({ type: "Response", requestId: "r", result: { ...status, ...changes } });
  for (const changes of [{ testEnabled: true }, { testExpiresAt: 123 }, { testEnabled: 1 }, { writeStopped: "yes" }]) {
    expect(() => read(changes)).toThrow();
  }
  for (const value of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => read({ sizeBytes: value })).toThrow();
    expect(() => read({ testEnabled: true, testExpiresAt: value })).toThrow();
  }
});

it("电脑和项目至少改一项，可分别恢复默认，调用者不能指定路径或身份", () => {
  for (const base of [{ type: "UpdateDevice" }, { type: "UpdateProject", projectId: "p" }]) {
    const ignored = { deviceId: "other", id: "other", path: "/other", hostname: "other" };
    expect(() => decodeCommand({ ...base, ...ignored })).toThrow();
    for (const name of ["", "  ", "a".repeat(201), false]) expect(() => decodeCommand({ ...base, name })).toThrow();
    for (const change of [{ name: "新名称" }, { name: null }, { icon: null }, { icon: { type: "builtin", name: "folder" } }]) {
      const command = { ...base, ...change };
      expect(decodeCommand({ ...command, ...ignored })).toStrictEqual(command);
    }
  }
  expect(() => decodeCommand({ type: "UpdateProject", name: "app" })).toThrow();
  expect(() => decodeCommand({ type: "UpdateProject", projectId: "", icon: null })).toThrow();
});

it("图标只接受单个表情或有界内置名称，命令和实体使用相同校验", () => {
  const device = { type: "Device", id: "d", name: "mini" };
  const command = { type: "UpdateDevice" };
  const builtin = { type: "builtin", name: "git-branch", color: "dark-blue" };
  const emoji = (emoji: string) => ({ type: "emoji", emoji });
  for (const icon of [emoji("❤"), emoji("🇨🇦"), emoji("👩🏽‍💻"), builtin]) {
    expect(decodeCommand({ ...command, icon: { ...icon, url: "ignored" } })).toStrictEqual({ ...command, icon });
    const notice = { type: "DeviceUpdated", device: { ...device, icon } };
    expect(decodeMessage(notice)).toStrictEqual(notice);
  }
  for (const icon of ["🎨", {}, emoji(""), emoji("a"), emoji("🎨🎨"), emoji("🎨".repeat(17)),
    { type: "builtin" }, { ...builtin, name: "a".repeat(65) }, { ...builtin, name: "https://example.org/icon" },
    { ...builtin, color: "#fff" }, { ...builtin, color: "a".repeat(33) }]) {
    expect(() => decodeCommand({ ...command, icon })).toThrow();
    expect(() => decodeEntity({ ...device, icon })).toThrow();
  }
  expect(() => decodeEntity({ ...device, icon: null })).toThrow();
  expect(() => decodeMessage({ type: "DeviceUpdated" })).toThrow();
  expect(decodeCommand({ ...command, name: "new", icon: { type: "image" } })).toBeUndefined();
});

it("拒绝不完整的目录、内网开关和指定模型，忽略未知模式", () => {
  expect(() => decodeCommand({ type: "SetLanEnabled" })).toThrow();
  expect(decodeCommand({ type: "SetLanEnabled", enabled: true })).toEqual({ type: "SetLanEnabled", enabled: true });
  for (const port of [0, 65536]) expect(() => decodeCommand({ type: "SetLanEnabled", enabled: true, port })).toThrow();
  expect(() => decodeCommand({ type: "ListDirectory", path: "" })).toThrow();
  expect(() => decodeMessage({ type: "Response", requestId: "r", result: {
    type: "ListDirectoryResult", path: "/", directories: [{ name: "x", path: "/x" }],
  } })).toThrow();
  for (const title of [{}, { mode: "model", runtimeId: "r" }, { mode: "model", model: "m" }]) {
    expect(() => decodeCommand({ type: "SetAssistSettings", title })).toThrow();
  }
  expect(decodeCommand({ type: "SetAssistSettings", title: { mode: "future" } })).toBeUndefined();
});

it("基础说明与提问卡可独立开关", () => {
  for (const change of [{ base: true }, { base: false }, { questionCards: true }, { base: true, questionCards: false }]) {
    const command = { type: "SetInstructionSettings", ...change };
    expect(decodeCommand(command)).toEqual(command);
  }
  expect(() => decodeCommand({ type: "SetInstructionSettings" })).toThrow();
});

it("系统代理开关必须带取值，响应只含开关", () => {
  expect(() => decodeCommand({ type: "SetProxySettings" })).toThrow();
  expect(() => decodeCommand({ type: "SetProxySettings", system: "on" })).toThrow();
  const response = { type: "Response", requestId: "r", result: { type: "ProxySettings", system: true } };
  expect(decodeMessage({ ...response, result: { ...response.result, url: "http://a:b@c" } })).toStrictEqual(response);
});

it("命名和建议独立修改，旧响应可读，建议必须对应会话和轮次", () => {
  const title = { mode: "off" };
  const suggestion = { mode: "model", runtimeId: "r", model: "m" };
  for (const change of [{ title }, { suggestion }, { title, suggestion }]) {
    const command = { type: "SetAssistSettings", ...change };
    expect(decodeCommand(command)).toEqual(command);
  }
  expect(() => decodeCommand({ type: "SetAssistSettings" })).toThrow();
  expect(() => decodeCommand({ type: "SetAssistSettings", suggestion: { mode: "model" } })).toThrow();
  expect(() => decodeCommand({ type: "SuggestInput", sessionId: "s" })).toThrow();
  expect(() => decodeCommand({ type: "SuggestInput", turnId: "t" })).toThrow();
  const response = (result: object) => ({ type: "Response", requestId: "r", result });
  const legacy = response({ type: "AssistSettings", title });
  expect(decodeMessage(legacy)).toEqual(legacy);
  for (const text of ["", "one\ntwo", "a".repeat(201)]) {
    expect(() => decodeMessage(response({ type: "InputSuggestion", text }))).toThrow();
  }
});

it("未知来源的命令单独跳过，文件查找须给出数量，插件命令须有正文", () => {
  const known = { source: "skill", name: "release", text: "$release" };
  const list = (commands: object[]) => ({ type: "Response", requestId: "r", result: { type: "CommandList", commands } });
  expect(decodeMessage(list([{ source: "future", name: "x" }, known]))).toEqual(list([known]));
  expect(() => decodeMessage(list([{ source: "skill", name: "" }]))).toThrow();
  for (const limit of [undefined, 0, 101]) {
    expect(() => decodeCommand({ type: "SearchMessages", query: "正文", limit })).toThrow();
    expect(() => decodeCommand({ type: "SearchFiles", projectId: "p", query: "", limit })).toThrow();
  }
  expect(() => decodeCommand({ type: "SearchMessages", query: "x".repeat(257), limit: 1 })).toThrow();
  const { commands: [command], ...contributes } = manifest.contributes;
  for (const wrong of [{ ...command, prompt: "" }, { ...command, name: "a b" }, { ...command, name: "a/b" }]) {
    expect(() => decodePluginManifest({ ...manifest, contributes: { ...contributes, commands: [wrong] } })).toThrow();
  }
});

it("分支可缺省，实体新增字段只读，不接受客户端指定来源或工作区", () => {
  const session = { type: "Session", id: "s", projectId: "p", runtimeId: "r", kind: "main",
    readOnly: false, canDelegate: true, config: {}, workspace: { path: "/detached", worktree: true } };
  for (const titleSource of ["prompt", "generated", "user", "delegation"]) {
    const value = { ...session, titleSource };
    expect(decodeEntity(value)).toEqual(value);
  }
  const rename = { type: "UpdateSession", sessionId: "s", title: "title" };
  expect(decodeCommand({ ...rename, titleSource: "prompt", workspace: session.workspace })).toEqual(rename);
  expect(() => decodeEntity({ ...session, workspace: {} })).toThrow();
  expect(() => decodeEntity({ type: "Project", id: "p", deviceId: "b", name: "app", path: "/p",
    repository: { root: "/p", worktree: false } })).toThrow();
});

it("Windows 确认中断只针对指定的后台进程，普通空闲停止不变", () => {
  const stop = { type: "StopDaemon" };
  expect(decodeCommand(stop)).toEqual(stop);
  expect(decodeCommand({ ...stop, forcePid: 1234 })).toEqual({ ...stop, forcePid: 1234 });
  for (const forcePid of [0, -1, 1.5, "1234"]) expect(() => decodeCommand({ ...stop, forcePid })).toThrow();
});
