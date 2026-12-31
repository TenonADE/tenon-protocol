import { expect, it } from "vitest";
import {
  canUsePeerCommand, commandResultTypes, decodeCommand, decodeMessage, isSharedCommand, type Message,
} from "../src/index.js";
import { exchange, log } from "./fixtures.js";

const call = (command: object) => ({ type: "PeerCall", callId: "c", command });

it("回放跨电脑引用、发布和会话回看，正反向共用七条命令", () => {
  const shared = new Set<string>();
  const results = new Map<string, string>();
  for (const frame of exchange("resource-access")) {
    if (frame.type === "Response") expect(frame.result.type).toBe(results.get(frame.requestId));
    if (frame.type !== "Request" && frame.type !== "PeerCall") continue;
    const { command } = frame;
    if (frame.type === "Request") results.set(frame.requestId, commandResultTypes[command.type]);
    expect(canUsePeerCommand(command)).toBe(command.type !== "SendTurn");
    if (isSharedCommand(command)) {
      shared.add(command.type);
      expect(decodeMessage(call(command))).toEqual(call(command));
    }
  }
  expect(shared).toEqual(new Set([
    "ReadPeerWorkbench", "UpdateTodo", "StartTodo", "UseArtifact", "UploadArtifactFile", "PublishArtifactVersion", "ReadPeerSession",
  ]));
});

it("允许修改来源电脑上的关联，只转发只读工具", () => {
  const update = { type: "UpdateTodo", todoId: "t", projectId: "p", artifactId: "n" };
  expect(decodeMessage(call(update))).toEqual(call(update));
  const publish = { type: "PublishArtifactVersion", artifactId: "n", uploadId: "u", entry: "note.md", url: "https://example.org" };
  expect(decodeMessage(call(publish))).toEqual(call(publish));
  const read = { type: "ReadPeerWorkbench", tool: "read_artifact", arguments: { artifactId: "n" } };
  expect(decodeMessage(call(read))).toEqual(call(read));
  for (const tool of ["delete_todo", "read_note", "list_notes"]) {
    expect(decodeCommand({ ...read, tool })).toBeUndefined();
    expect(decodeMessage(call({ ...read, tool }))).toBeUndefined();
  }
});

it("反向调用拒收派任务、答复和本机命令", () => {
  const accept = log<Message>("exchanges/peers-normal").find(f => f.type === "Request" && f.command.type === "AcceptRemoteDelegation");
  if (accept?.type !== "Request") throw new Error("缺少委派样本");
  for (const command of [
    accept.command, { type: "PeerReply", callId: "c", result: { type: "Ok" } },
    { type: "UpdateArtifact", artifactId: "n", expectedVersion: 1, markdown: "正文" },
    { type: "ListRemoteProjects", linked: true }, { type: "GetTodo", todoId: "t" }, { type: "DeleteTodo", todoId: "t" },
  ] as const) {
    expect(isSharedCommand(command)).toBe(false);
    expect(canUsePeerCommand(command)).toBe(command.type === "AcceptRemoteDelegation" || command.type === "PeerReply");
    expect(decodeMessage(call(command))).toBeUndefined();
  }
});

it("App 能导入和重试，导入命令不向其他 daemon 开放", () => {
  const responses = exchange("artifact-import").filter(frame => frame.type === "Response");
  expect(responses.map(frame => frame.result.type)).toEqual(["Ok", commandResultTypes.ImportArtifact, "ArtifactPublished"]);
  expect(responses[1]!.result).toEqual(responses[2]!.result);
  const command = { type: "ImportArtifact", artifactId: "a", uploadId: "u", entry: "note.md", title: "A" } as const;
  expect(decodeCommand(command)).toEqual(command);
  expect(isSharedCommand(command)).toBe(false);
  expect(canUsePeerCommand(command)).toBe(false);
  expect(decodeMessage(call(command))).toBeUndefined();
  for (const field of ["artifactId", "uploadId", "entry", "title"]) {
    expect(() => decodeCommand({ ...command, [field]: "" })).toThrow(TypeError);
  }
});

it("正反向上传都按实际字节检查分片", () => {
  const upload = { type: "UploadArtifactFile", artifactId: "a", uploadId: "u", path: "a", size: 20 * 1024 * 1024, offset: 0 };
  const data = Buffer.alloc(512 * 1024).toString("base64");
  for (const fields of [{ data }, { size: 0, data: "" }]) {
    const command = { ...upload, ...fields };
    expect(decodeCommand(command)).toEqual(command);
    expect(decodeMessage(call(command))).toEqual(call(command));
  }
  for (const fields of [{ data: Buffer.alloc(512 * 1024 + 1).toString("base64") }, { data: "YQ==", offset: upload.size },
    { data: "a" }, { data: "!!!!" }, { data: "" }, { data, size: upload.size + 1 }]) {
    const command = { ...upload, ...fields };
    expect(() => decodeCommand(command)).toThrow(TypeError);
    expect(() => decodeMessage(call(command))).toThrow(TypeError);
  }
});
