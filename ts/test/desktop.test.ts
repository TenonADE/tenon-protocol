import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { decodePluginManifest } from "../src/plugin-manifest.js";
import manifest from "../../fixtures/valid/plugin-manifest.json" with { type: "json" };
import { exchange } from "./fixtures.js";

it("桌面命令按连接协商，结果匹配，完全档的 daemon 也不能代用户调用", () => {
  const frames = exchange("desktop");
  const [hello, welcome] = frames;
  if (hello.type !== "Hello" || welcome.type !== "Welcome") throw new Error("缺少握手");
  const features = { lanControl: true, projectDirectories: true, assistSettings: true, instructionSettings: true, inputSuggestions: true,
    inputCommands: true, fileSearch: true, projectRemoval: true, daemonControl: true, builtinPlugins: true };
  expect(negotiatePeerFeatures(hello.features, welcome.features)).toMatchObject(features);
  for (const key of Object.keys(features)) {
    expect(negotiatePeerFeatures(features, { ...features, [key]: false })).toMatchObject({ [key]: false });
    expect(negotiatePeerFeatures(undefined, features)).toMatchObject({ [key]: false });
  }
  const expected = new Map<string, string>();
  for (const frame of frames) {
    if (frame.type === "Request") {
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
      expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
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

it("基础说明只有开和关", () => {
  for (const base of [true, false]) {
    const command = { type: "SetInstructionSettings", base };
    expect(decodeCommand(command)).toEqual(command);
  }
  expect(() => decodeCommand({ type: "SetInstructionSettings" })).toThrow();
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
    expect(() => decodeCommand({ type: "SearchFiles", projectId: "p", query: "", limit })).toThrow();
  }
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
