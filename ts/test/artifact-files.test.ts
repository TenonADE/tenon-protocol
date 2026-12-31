import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const command = { type: "ReadArtifactFile", sessionId: "s", source: "file", path: "web/index.html" } as const;

it("双方开启 artifactFiles 后按版本分段读取，支持空文件，不向其他 daemon 开放", () => {
  const feature = { artifactFiles: true };
  expect(negotiatePeerFeatures(feature, feature).artifactFiles).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).artifactFiles).toBe(false);
  expect(negotiatePeerFeatures({ artifactFiles: false }, feature).artifactFiles).toBe(false);
  expect(canUsePeerCommand(command)).toBe(false);
  expect(commandResultTypes.ReadArtifactFile).toBe("ArtifactFileData");
  exchange("artifact-files");
});

it("读取文件忽略未知字段，跳过未知来源，显式偏移必须带版本", () => {
  expect(decodeCommand({ ...command, extra: true })).toStrictEqual(command);
  expect(decodeCommand({ ...command, source: "future" })).toBeUndefined();
  expect(decodeCommand({ ...command, offset: 0, version: "v" })).toMatchObject({ offset: 0 });
  for (const fields of [
    { sessionId: "" }, { source: "" }, { projectId: "" }, { path: "" }, { path: "a".repeat(4097) },
    { offset: 0 }, { version: "" }, { version: "v".repeat(129) }, { version: "v", offset: 20971521 },
  ]) {
    expect(() => decodeCommand({ ...command, ...fields })).toThrow(TypeError);
  }
});

it("按原始字节检查分片上限和文件边界", () => {
  const result = { type: "ArtifactFileData", version: "v", mimeType: "text/html", size: 20971520, offset: 0 };
  const read = (fields: object) => decodeMessage({ type: "Response", requestId: "r", result: { ...result, ...fields } });
  const data = Buffer.alloc(512 * 1024).toString("base64");
  expect(read({ data })).toMatchObject({ result: { data } });
  for (const fields of [
    { data: Buffer.alloc(512 * 1024 + 1).toString("base64") }, { data: "bad!" }, { data: "a" },
    { data: "" }, { data: "YQ==", size: 0 }, { data: "YQ==", offset: 20971520 },
    { data, mimeType: "" }, { data, mimeType: "a".repeat(257) }, { data, size: 20971521 },
  ]) {
    expect(() => read(fields)).toThrow(TypeError);
  }
});

it("插件运行链接只保留相对路径和可选项目编号", () => {
  const link = { type: "artifactFile", path: "web/index.html", projectId: "p" };
  const view = (target: object) => ({
    type: "Response", requestId: "view",
    result: { type: "PluginView", pluginId: "files", viewId: "files",
      content: { type: "list", items: [{ id: "run", title: "运行", link: target }] } },
  });
  expect(decodeMessage(view({ ...link, sessionId: "other" }))).toStrictEqual(view(link));
  expect(() => decodeMessage(view({ ...link, path: "a".repeat(4097) }))).toThrow(TypeError);
});

it("按来源检查会话和产物版本，产物版本不能代替文件指纹", () => {
  const read = { type: "ReadArtifactFile", source: "artifact", path: "index.html" };
  const snapshot = { ...read, artifactId: "a", artifactVersion: 1 };
  expect(decodeCommand(snapshot)).toStrictEqual(snapshot);
  expect(decodeCommand({ ...snapshot, offset: 0, version: "fp" })).toMatchObject({ offset: 0, version: "fp" });
  for (const invalid of [
    { ...snapshot, source: "file" }, { ...read, artifactId: "a" }, { ...read, artifactVersion: 1 },
    { ...snapshot, artifactId: "" }, { ...snapshot, artifactId: "a".repeat(129) },
    { ...snapshot, artifactVersion: 0 }, { ...snapshot, artifactVersion: 1.5 }, { ...snapshot, offset: 0 },
  ]) {
    expect(() => decodeCommand(invalid)).toThrow(TypeError);
  }
});

it("产物管理命令与响应配对，daemon 间不开放", () => {
  const results = new Map<string, string>();
  for (const frame of exchange("artifacts")) {
    if (frame.type === "Request") {
      expect(canUsePeerCommand(frame.command)).toBe(false);
      results.set(frame.requestId, commandResultTypes[frame.command.type]);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(results.get(frame.requestId));
    if (frame.type === "ArtifactUpdated" && frame.artifact) {
      expect(() => decodeMessage({ ...frame, artifactId: "other" })).toThrow("Artifact ID mismatch");
    }
  }
  expect(decodeCommand({ type: "ListArtifacts" })).toStrictEqual({ type: "ListArtifacts" });
  const page = { type: "ListArtifacts", kind: "note", projectId: "p", query: "指南", limit: 10, cursor: "next" };
  expect(decodeCommand(page)).toStrictEqual(page);
  expect(decodeCommand({ ...command, source: "note" })).toBeUndefined();
  for (const invalid of [
    { ...page, limit: 0 }, { ...page, cursor: "" }, { ...page, cursor: "x".repeat(513) },
    { type: "GetArtifact" }, { type: "DeleteArtifact", artifactId: "" },
  ]) {
    expect(() => decodeCommand(invalid)).toThrow(TypeError);
  }
});

it("笔记的摘要、详情和卡片都限定为单文件 note.md", () => {
  const note = { id: "n", kind: "note", title: "摘录", entry: "note.md", fileCount: 1, totalBytes: 6 };
  for (const fields of [{ entry: "index.html" }, { fileCount: 2 }]) {
    const artifact = { ...note, ...fields, latestVersion: 1, sessions: [], createdAt: 1, updatedAt: 1 };
    expect(() => decodeMessage({ type: "ArtifactUpdated", artifactId: "n", artifact })).toThrow(TypeError);
    const result = { type: "ArtifactDetailResult", artifact: { ...artifact, versions: [] } };
    expect(() => decodeMessage({ type: "Response", requestId: "r", result })).toThrow(TypeError);
    expect(() => decodeItem({ ...note, ...fields, type: "artifact", status: "completed",
      artifactId: "n", version: 1, action: "created" })).toThrow(TypeError);
  }
});

it("画布卡片记录创建时的版本，未知种类按兼容规则跳过", () => {
  const card = {
    type: "artifact", id: "i", status: "completed", artifactId: "a", version: 1, action: "created",
    title: "画布", kind: "canvas", entry: "canvas.json", fileCount: 2, totalBytes: 200,
  };
  expect(decodeItem(card)).toStrictEqual(card);
  expect(decodeItem({ ...card, kind: "future" })).toBeUndefined();
  for (const fields of [{ version: 0 }, { status: "running" }, { entry: "" }, { fileCount: 0 }, { totalBytes: -1 }]) {
    expect(() => decodeItem({ ...card, ...fields })).toThrow(TypeError);
  }
});

it("发送、引导和话题首句支持通用资源引用，保留旧消息并限制数量和字段长度", () => {
  const ref = { pluginId: "notes", kind: "note", id: "n", title: "需求" };
  const message = { text: "@需求", resourceReferences: [ref] };
  const send = { type: "SendTurn", sessionId: "s", text: message.text };
  for (const value of [
    send, { ...send, ...message }, { ...send, type: "SteerTurn", turnId: "t", ...message },
    { type: "OpenTopic", sessionId: "s", message },
  ]) expect(decodeCommand(value)).toStrictEqual(value);
  const read = (resourceReferences: object[]) => decodeCommand({ ...send, resourceReferences });
  const refs = Array.from({ length: 20 }, (_, i) => ({ ...ref, id: String(i) }));
  expect(read(refs)).toMatchObject({ resourceReferences: refs });
  expect(() => read([])).toThrow(TypeError);
  expect(() => read([...refs, ref])).toThrow(TypeError);
  for (const [key, max] of Object.entries({ pluginId: 64, kind: 32, id: 128, title: 200 })) {
    expect(read([{ ...ref, [key]: "x".repeat(max) }])).toBeDefined();
    for (const value of ["", "x".repeat(max + 1)]) expect(() => read([{ ...ref, [key]: value }])).toThrow(TypeError);
  }
});
