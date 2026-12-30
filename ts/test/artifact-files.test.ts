import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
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
  expect(decodeCommand({ ...command, source: "artifact" })).toBeUndefined();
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
