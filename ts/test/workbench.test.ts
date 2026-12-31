import { expect, it } from "vitest";
import invalid from "../../fixtures/invalid/workbench.json" with { type: "json" };
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, decodeMessage, negotiatePeerFeatures,
} from "../src/index.js";
import { exchange } from "./fixtures.js";

it("工作台独立协商，列表命令只供用户客户端使用", () => {
  const feature = { workbench: true };
  expect(negotiatePeerFeatures(feature, feature)).toMatchObject({ workbench: true, artifacts: false, artifactFiles: false });
  expect(negotiatePeerFeatures(feature, { artifacts: true }).workbench).toBe(false);
  expect(negotiatePeerFeatures({}, feature).workbench).toBe(false);
  for (const type of ["ListTodos", "ListNotes"] as const) {
    expect(canUsePeerCommand({ type })).toBe(false);
    expect(decodeCommand({ type, cursor: "next", sort: "title" })).toEqual({ type, cursor: "next" });
  }
});

it("回放预览、保存、离线重发、开始做、完成和撤销，推送 ID 必须匹配", () => {
  const results = new Map<string, string>();
  const states: string[] = [];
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
    if (frame.type === "NoteUpdated" && frame.note) {
      expect(() => decodeMessage({ ...frame, noteId: "other" })).toThrow("Note ID mismatch");
    }
  }
  expect(states).toEqual(["pending", "inProgress", "completed", "inProgress"]);
  expect(errors).toEqual(["NoteLoginRequired", "NoteNoContent", "NoteUnreachable", "FirecrawlNotConfigured"]);
});

it.each(invalid)("拒绝缺字段、越界或来源冲突的工作台消息 %#", frame => {
  expect(() => decodeMessage(frame)).toThrow(TypeError);
});

it("修改待办可逐项清空，截止日按公历校验", () => {
  const update = { type: "UpdateTodo", todoId: "t" };
  const clear = { ...update, description: null, projectId: null, quadrant: null, dueDate: null, noteId: null };
  expect(decodeCommand(clear)).toStrictEqual(clear);
  expect(decodeCommand({ ...update, dueDate: "2028-02-29" })).toBeDefined();
  for (const fields of [{}, { title: null }, { status: null }, { dueDate: "2028-02-29Z" }, { dueDate: "2027-04-31" },
    { description: "x".repeat(4001) }, { todoId: "x".repeat(129), projectId: null }]) {
    expect(() => decodeCommand({ ...update, ...fields })).toThrow(TypeError);
  }
});

it("草稿、手写或粘贴正文、仅网址分别保存，图片分段仍需文件指纹", () => {
  const save = { type: "SaveNote", noteId: "n" };
  const url = "https://example.org";
  for (const fields of [{ draftId: "d" }, { markdown: "# 标题" }, { markdown: "摘录", url }, { url }]) {
    expect(decodeCommand({ ...save, ...fields })).toStrictEqual({ ...save, ...fields });
  }
  const project = { deviceId: "d", projectId: "p", name: "工作" };
  for (const command of [
    { ...save, draftId: "d", url }, { ...save, markdown: "x".repeat(131073) }, { ...save, url, projects: Array(65).fill(project) },
    { type: "UpdateNote", noteId: "n" }, { type: "FetchNote", url: "file:///tmp/file" },
    { type: "ReadArtifactFile", source: "note", path: "a.png", noteId: "n", offset: 0 },
  ]) expect(() => decodeCommand(command)).toThrow(TypeError);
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
  const note = { ...ref, kind: "note" };
  const card = { ...send, text: "总结这篇 @测试", resourceReferences: [{ ...note, card: true }] };
  expect(decodeCommand(card)).toStrictEqual(card);
  expect(() => decodeCommand({ ...card, text: "" })).toThrow();
  const steer = { ...send, type: "SteerTurn", turnId: "t", text: "@测试", resourceReferences: [note] };
  expect(decodeCommand(steer)).toStrictEqual(steer);
  for (const refs of [[ref], [start, start], [{ ...start, kind: "note" }], [{ ...start, pluginId: "other" }]]) {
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
