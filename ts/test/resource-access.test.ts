import { expect, it } from "vitest";
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeMessage, negotiatePeerFeatures,
  resourceCommandTarget, type Command, type ResourceCommand,
} from "../src/index.js";
import { MAX_FRAME_BYTES } from "../src/connection/index.js";
import { exchange } from "./fixtures.js";

const use = (command: object) => ({ type: "UseResource", grant: "g", command } as const);
const call = (command: object) => ({ type: "ResourceCall", callId: "c", input: use(command) });
const reply = (data: object) => ({ type: "ResourceReply", callId: "c", data });
const result = (result: object) => ({ type: "ResourceResult", result });
const response = (data: object) => ({ type: "Response", requestId: "r", result: result(data) });

it("跨机能力独立协商，只有封装的访问和反向答复对 peer 开放", () => {
  const bit = { resourceAccess: true };
  expect(negotiatePeerFeatures(bit, bit)).toMatchObject({ resourceAccess: true, workbench: false, artifacts: false });
  expect(negotiatePeerFeatures(bit, { workbench: true }).resourceAccess).toBe(false);
  expect(negotiatePeerFeatures({}, bit).resourceAccess).toBe(false);
  expect(canUsePeerCommand({ type: "GetTodo", todoId: "t1" })).toBe(false);
  expect(canUsePeerCommand({ type: "GrantResource", kind: "todo", id: "t1", deviceId: "B" })).toBe(false);
  expect(decodeCommand({ type: "GrantResource", kind: "file", id: "f", deviceId: "B" })).toBeUndefined();
});

it("回放授权、反向开始做、直接读取和拒绝、勾选、分段发布与两张来源卡片", () => {
  const pending = new Map<string, Command>();
  const calls = new Set<string>();
  const targets = new Map<string, object>();
  const cards = [];
  for (const frame of exchange("resource-access")) {
    if (frame.type === "ResourceCall") {
      expect(frame.input.command.type).toBe("StartTodo");
      expect(resourceCommandTarget(frame.input.command)).toEqual(targets.get(frame.input.grant));
      calls.add(frame.callId);
    }
    if (frame.type === "Request") {
      const c = frame.command;
      pending.set(frame.requestId, c);
      expect(canUsePeerCommand(c)).toBe(c.type === "UseResource" || c.type === "ResourceReply");
      if (c.type === "ResourceReply") {
        expect(calls.delete(c.callId)).toBe(true);
        expect(c.data).toEqual(result({ type: "Ok" }));
      }
      if (c.type === "UseResource") {
        const target = resourceCommandTarget(c.command);
        if (frame.requestId === "refused") expect(target).not.toEqual(targets.get(c.grant));
        else expect(target).toEqual(targets.get(c.grant));
      }
    }
    if (frame.type === "Response") {
      const command = pending.get(frame.requestId)!;
      expect(frame.result.type).toBe(commandResultTypes[command.type]);
      if (frame.result.type === "ResourceGranted") {
        if (command.type !== "GrantResource") throw new Error("缺少授权请求");
        targets.set(frame.result.source.grant, { kind: command.kind, id: command.id });
      }
      if (frame.requestId === "complete") expect(frame.result).toMatchObject({ result: { previousStatus: "inProgress" } });
    }
    if (frame.type === "Error") expect(frame).toMatchObject({ requestId: "refused", error: { code: "PermissionDenied" } });
    if (frame.type === "StreamData" && frame.event.type === "ItemAdded") cards.push(frame.event.item);
  }
  expect(calls.size).toBe(0);
  expect(cards).toMatchObject([
    { type: "userMessage", text: "" },
    { type: "todoCompleted", todo: { deviceId: "A", todoId: "t1" }, previousStatus: "inProgress" },
    { type: "artifact", deviceId: "A", artifactId: "a1", version: 2 },
  ]);
});

it("来源只给工作台三类引用，开始做可同时带来源", () => {
  const source = { deviceId: "A", name: "书房电脑", grant: "g" };
  const ref = { pluginId: "workbench", kind: "todo", title: "更新首页", id: "t1", source };
  const send = (fields: object) => ({ type: "SendTurn", sessionId: "s", text: "@首页", resourceReferences: [{ ...ref, ...fields }] });
  const message = { text: "", resourceReferences: [{ ...ref, start: true }] };
  const topic = { type: "OpenTopic", sessionId: "s", message };
  expect(decodeCommand(topic)).toEqual(topic);
  for (const fields of [{ pluginId: "other" }, { kind: "file" }, { source: { ...source, grant: "" } },
    { source: { ...source, deviceId: "" } }, { source: { deviceId: "A", grant: "g" } }]) {
    expect(() => decodeCommand(send(fields))).toThrow(TypeError);
  }
});

it("白名单按种类和 ID 定位，不能借待办改关联或借图片读草稿和工作目录", () => {
  const update = { type: "UpdateTodo", todoId: "t", status: "completed" } as const;
  const image = { type: "ReadArtifactFile", source: "note", path: "a.png", noteId: "n" } as const;
  const html = { type: "ReadArtifactFile", source: "artifact", path: "index.html", artifactId: "a", artifactVersion: 1 } as const;
  for (const [command, kind, id] of [
    [update, "todo", "t"], [image, "note", "n"], [html, "artifact", "a"],
    [{ type: "GetNote", noteId: "n" }, "note", "n"], [{ type: "GetArtifact", artifactId: "a" }, "artifact", "a"],
  ] as const) {
    expect(decodeCommand(use(command))).toEqual(use(command));
    expect(resourceCommandTarget(command)).toEqual({ kind, id });
  }
  const denied: ResourceCommand[] = [
    { ...update, projectId: null }, { ...update, noteId: null }, { ...update, projectId: "p" }, { ...update, noteId: "n" },
    { ...image, draftId: "d" }, { ...image, artifactId: "a" }, { ...html, noteId: "n" }, { ...html, sessionId: "s" },
    { type: "ReadArtifactFile", source: "file", sessionId: "s", path: "a" },
    { type: "ReadArtifactFile", source: "note", draftId: "d", path: "a" },
  ];
  for (const command of denied) {
    expect(resourceCommandTarget(command)).toBeUndefined();
    expect(canUsePeerCommand({ type: "UseResource", grant: "g", command })).toBe(false);
    expect(() => decodeCommand(use(command))).toThrow(TypeError);
    expect(() => decodeMessage(call(command))).toThrow(TypeError);
  }
  for (const command of [{ type: "ListTodos" }, { type: "DeleteArtifact", artifactId: "a" },
    { type: "CreateTodo", todoId: "t", title: "新建" }, { type: "UpdateNote", noteId: "n", title: "修改" }] as const) {
    expect(resourceCommandTarget(command)).toBeUndefined();
    expect(decodeCommand(use(command))).toBeUndefined();
  }
});

it("正反向收发按实际字节检查文件分片，单次只答结果或错误", () => {
  const upload = { type: "UploadArtifactFile", artifactId: "a", uploadId: "u", path: "a", size: 20 * 1024 * 1024, offset: 0 };
  const data = Buffer.alloc(512 * 1024).toString("base64");
  const large = call({ ...upload, data });
  expect(Buffer.byteLength(JSON.stringify(large))).toBeLessThanOrEqual(MAX_FRAME_BYTES);
  expect(decodeMessage(large)).toEqual(large);
  expect(decodeCommand(use({ ...upload, size: 0, data: "" }))).toBeDefined();
  for (const fields of [{ data: Buffer.alloc(512 * 1024 + 1).toString("base64") }, { data: "YQ==", offset: upload.size },
    { data: "a" }, { data: "!!!!" }, { data: "" }, { data, size: upload.size + 1 }]) {
    expect(() => decodeCommand(use({ ...upload, ...fields }))).toThrow(TypeError);
    expect(() => decodeMessage(call({ ...upload, ...fields }))).toThrow(TypeError);
    const read = { type: "ArtifactFileData", version: "v", mimeType: "text/html", offset: 0, size: upload.size, ...fields };
    expect(() => decodeMessage(response(read))).toThrow(TypeError);
    expect(() => decodeCommand(reply(result(read)))).toThrow(TypeError);
  }
  const error = reply({ type: "CommandError", code: "NotFound", message: "Unknown todo" });
  expect(decodeCommand(error)).toEqual(error);
  expect(decodeCommand(reply(result({ type: "TodoList", todos: [] })))).toBeUndefined();
});

it("本机和跨机发布的产物摘要共用文件数和总字节上限", () => {
  const artifact = { id: "a", title: "首页", kind: "html", latestVersion: 2, entry: "index.html",
    fileCount: 256, totalBytes: 64 * 1024 * 1024, createdAt: 1, updatedAt: 2 };
  const publish = (fields: object) => response({ type: "ArtifactPublished", artifact: { ...artifact, ...fields } });
  const update = (fields: object) => ({ type: "ArtifactUpdated", artifactId: "a", artifact: { ...artifact, ...fields } });
  for (const frame of [publish, update]) {
    expect(decodeMessage(frame({}))).toEqual(frame({}));
    expect(() => decodeMessage(frame({ fileCount: 257 }))).toThrow(TypeError);
    expect(() => decodeMessage(frame({ totalBytes: artifact.totalBytes + 1 }))).toThrow(TypeError);
  }
});

it("搬迁保留原 ID、时间、会话和远端笔记，项目可按远端仓库标识匹配", () => {
  const note = { deviceId: "A", id: "n1", title: "说明" };
  const sessions = [{ deviceId: "A", sessionId: "s1", title: "测试", usedAt: 2 }];
  const todo = { id: "t1", title: "测试", projectId: "p", status: "completed", note, sessions, createdAt: 1, updatedAt: 3, completedAt: 3 };
  const command = { type: "ImportTodo", todo };
  expect(decodeCommand(command)).toEqual(command);
  expect(canUsePeerCommand(decodeCommand(command)!)).toBe(false);
  expect(decodeCommand(use(command))).toBeUndefined();
  expect(() => decodeCommand({ ...command, todo: { ...todo, status: "pending" } })).toThrow(TypeError);
  const repository = { id: "local", repositoryKey: "github.com/example/app", root: "/app", worktree: false };
  const project = { type: "Project", id: "p", deviceId: "B", name: "网站", path: "/app", repository };
  expect(decodeEntity(project)).toEqual(project);
});
