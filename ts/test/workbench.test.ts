import { expect, it } from "vitest";
import invalid from "../../fixtures/invalid/workbench.json" with { type: "json" };
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeEvent, decodeItem, decodeMessage, negotiatePeerFeatures,
} from "../src/index.js";
import { exchange } from "./fixtures.js";

it("待办和产物共用新能力，旧工作台和跨机访问都不能替代它", () => {
  const feature = { unifiedWorkbench: true };
  const old = decodeMessage({ type: "Hello", versions: { min: 4, max: 4 },
    features: { workbench: true, artifacts: true, resourceAccess: true } });
  if (old?.type !== "Hello") throw new Error("旧端握手失败");
  expect(old.features).toEqual({ resourceAccess: true });
  expect(negotiatePeerFeatures(feature, feature)).toMatchObject({ unifiedWorkbench: true, artifactFiles: false });
  expect(negotiatePeerFeatures(feature, old.features).unifiedWorkbench).toBe(false);
  expect(negotiatePeerFeatures(old.features, feature).unifiedWorkbench).toBe(false);
  for (const type of ["ListTodos", "ListArtifacts"] as const) {
    expect(canUsePeerCommand({ type })).toBe(false);
    expect(decodeCommand({ type, cursor: "next", sort: "title" })).toEqual({ type, cursor: "next" });
  }
});

it("回放预览、保存、离线重发、开始做、完成和撤销，推送 ID 必须匹配", () => {
  const results = new Map<string, string>();
  const states: string[] = [];
  const versions: number[] = [];
  let markdown = "";
  const errors: string[] = [];
  for (const frame of exchange("workbench")) {
    if (frame.type === "Request") {
      expect(canUsePeerCommand(frame.command)).toBe(frame.command.type === "UpdateTodo");
      results.set(frame.requestId, commandResultTypes[frame.command.type]);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(results.get(frame.requestId));
    if (frame.type === "Error" && frame.error.type === "CommandError") errors.push(frame.error.code);
    if (frame.type === "TodoUpdated" && frame.todo) {
      if (frame.todoId === "todo1") states.push(frame.todo.status);
      expect(() => decodeMessage({ ...frame, todoId: "other" })).toThrow("Todo ID mismatch");
    }
    if (frame.type === "Request" && (frame.command.type === "SaveNote" || frame.command.type === "UpdateArtifact")) {
      if (frame.command.type === "SaveNote" || frame.command.expectedVersion === versions.at(-1)) {
        markdown = frame.command.markdown ?? markdown;
      }
    }
    if (frame.type === "Response" && frame.result.type === "ArtifactFileData") {
      expect(Buffer.from(frame.result.data, "base64")).toEqual(Buffer.from(markdown));
    }
    if (frame.type === "ArtifactUpdated" && frame.artifactId === "n1" && frame.artifact) {
      expect(frame.artifact).toMatchObject({ kind: "note", entry: "note.md", fileCount: 1, totalBytes: Buffer.byteLength(markdown) });
      versions.push(frame.artifact.latestVersion);
      expect(() => decodeMessage({ ...frame, artifactId: "other" })).toThrow("Artifact ID mismatch");
    }
  }
  expect(versions).toEqual([1, 2, 2]);
  expect(states).toEqual(["pending", "inProgress", "completed", "inProgress"]);
  expect(errors).toEqual(["ArtifactChanged", "NoteLoginRequired", "NoteNoContent", "NoteUnreachable", "FirecrawlNotConfigured"]);
});

it.each(invalid)("拒绝缺字段、越界或来源网址无效的工作台消息 %#", frame => {
  expect(() => decodeMessage(frame)).toThrow(TypeError);
});

it("修改待办可逐项清空，截止日按公历校验", () => {
  const update = { type: "UpdateTodo", todoId: "t" };
  const clear = { ...update, description: null, projectId: null, quadrant: null, dueDate: null, artifactId: null };
  expect(decodeCommand(clear)).toStrictEqual(clear);
  expect(decodeCommand({ ...update, dueDate: "2028-02-29" })).toBeDefined();
  for (const fields of [{}, { title: null }, { status: null }, { dueDate: "2028-02-29Z" }, { dueDate: "2027-04-31" },
    { description: "x".repeat(4001) }, { todoId: "x".repeat(129), projectId: null }]) {
    expect(() => decodeCommand({ ...update, ...fields })).toThrow(TypeError);
  }
});

it("笔记保存必须有正文，来源网址可选，改项目可以传 null", () => {
  const save = { type: "SaveNote", artifactId: "n" };
  const url = "https://example.org";
  const update = { type: "UpdateArtifact", artifactId: "n" };
  for (const command of [
    { ...save, markdown: "# 标题" }, { ...save, markdown: "摘录", url, projectId: "p" },
    { ...update, projectId: null }, { ...update, title: "标题", expectedVersion: 1 },
    { ...update, markdown: "正文", expectedVersion: 2 },
  ]) expect(decodeCommand(command)).toStrictEqual(command);
  for (const command of [
    { ...save, url }, { ...save, draftId: "d" }, { ...save, markdown: "x".repeat(131073) },
    { ...update, expectedVersion: 1 }, { ...update, markdown: "正文" }, { ...update, markdown: "正文", expectedVersion: 0 },
    { ...update, title: "标题", expectedVersion: 1.5 }, { ...update, title: "" }, { ...update, markdown: "", expectedVersion: 2 }, { type: "FetchNote", url: "file:///tmp/file" },
  ]) expect(() => decodeCommand(command)).toThrow(TypeError);
});

it("历史笔记引用保留正文，新消息只能引用待办或产物", () => {
  const ref = { pluginId: "workbench", kind: "note", id: "n", title: "旧笔记" };
  for (const old of [ref, { ...ref, source: { deviceId: "A", name: "书房电脑" } }]) {
    const message = { text: "@旧笔记", resourceReferences: [old] };
    const item = { type: "userMessage", id: "i", turnId: "t", status: "completed", ...message };
    expect(decodeItem(item)).toStrictEqual(item);
    for (const command of [
      { type: "SendTurn", sessionId: "s", ...message }, { type: "SteerTurn", sessionId: "s", turnId: "t", ...message },
      { type: "OpenTopic", sessionId: "s", message },
    ]) expect(() => decodeCommand(command)).toThrow(TypeError);
  }
  expect(decodeEvent({ type: "ItemAdded", sessionId: "s", seq: 2, item: { type: "noteSaved" } }))
    .toEqual({ type: "unknown-event", originalType: "ItemAdded", sessionId: "s", seq: 2 });
});

it("只有从一条工作台待办开始做可免填文本，普通提及和引导不启动", () => {
  const ref = { pluginId: "workbench", kind: "todo", id: "t", title: "测试" };
  const start = { ...ref, start: true };
  const message = { text: "", resourceReferences: [start] };
  const send = { type: "SendTurn", sessionId: "s", ...message };
  const topic = { type: "OpenTopic", sessionId: "s", message };
  expect(decodeCommand(topic)).toStrictEqual(topic);
  expect(decodeCommand(send)).toStrictEqual(send);
  expect(decodeCommand({ ...send, text: "@测试", resourceReferences: [ref] })).toBeDefined();
  const artifact = { ...ref, kind: "artifact" };
  const card = { ...send, text: "总结这篇 @测试", resourceReferences: [{ ...artifact, card: true }] };
  expect(decodeCommand(card)).toStrictEqual(card);
  expect(() => decodeCommand({ ...card, text: "" })).toThrow();
  const steer = { ...send, type: "SteerTurn", turnId: "t", text: "@测试", resourceReferences: [artifact] };
  expect(decodeCommand(steer)).toStrictEqual(steer);
  for (const refs of [[ref], [start, start], [{ ...start, kind: "artifact" }], [{ ...start, pluginId: "other" }]]) {
    expect(() => decodeCommand({ ...send, resourceReferences: refs })).toThrow(TypeError);
  }
  expect(() => decodeCommand({ ...send, type: "SteerTurn", turnId: "t", text: "补充" })).toThrow(TypeError);
});

it("列表跳过陌生状态，完成卡只能撤回到未完成的状态", () => {
  const result = { type: "TodoList", todos: [], nextCursor: "next" };
  const message = { type: "Response", requestId: "r", result };
  const todo = { id: "t", title: "学习", status: "future", sessions: [], createdAt: 1, updatedAt: 1 };
  const list = (status: string) => decodeMessage({ ...message, result: { ...result, todos: [{ ...todo, status }] } });
  expect(list("future")).toStrictEqual(message);
  expect(() => list("completed")).toThrow(TypeError);
  const card = { type: "todoCompleted", id: "c", status: "completed", todo: { todoId: "t", title: "学习" } };
  expect(decodeItem({ ...card, previousStatus: "pending" })).toBeDefined();
  expect(() => decodeItem({ ...card, previousStatus: "completed" })).toThrow(TypeError);
});
