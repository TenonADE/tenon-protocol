import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeItem, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const id = "7d0c1f0e-5a3b-4c58-9a51-0f6f4c2f9b11";

it("附件分段上传、发送和回读，结果类型与命令对应", () => {
  const expected = new Map<string, string>();
  for (const frame of exchange("attachments")) {
    if (frame.type === "Request") expected.set(frame.requestId, commandResultTypes[frame.command.type]);
    if (frame.type === "Response") expect(frame.result.type).toBe(expected.get(frame.requestId));
  }
  const feature = { attachments: true };
  expect(negotiatePeerFeatures(feature, feature).attachments).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).attachments).toBe(false);
  expect(canUsePeerCommand("full", { type: "ReadAttachment", attachmentId: id })).toBe(false);
});

it("只有带附件时正文才能为空，数量和 ID 受限", () => {
  const ids = (count: number) => Array.from({ length: count }, (_, i) => id.slice(0, -2) + String(i).padStart(2, "0"));
  for (const base of [{ type: "SendTurn", sessionId: "s" }, { type: "SteerTurn", sessionId: "s", turnId: "t" }]) {
    expect(() => decodeCommand({ ...base, text: "" })).toThrow();
    expect(decodeCommand({ ...base, text: "", attachments: ids(20) })).toBeDefined();
    for (const attachments of [[], ids(21), [id, id], ["../../etc"], [id.toUpperCase()]]) {
      expect(() => decodeCommand({ ...base, text: "a", attachments })).toThrow();
    }
  }
  const item = { type: "userMessage", id: "m", turnId: "t", status: "completed", text: "" };
  expect(() => decodeItem(item)).toThrow();
  expect(decodeItem({ ...item, attachments: [{ id, name: "a", mimeType: "text/plain", size: 0 }] })).toBeDefined();
});

it("上传限制单段和整个文件的大小", () => {
  const command = { type: "UploadAttachment", attachmentId: id, name: "a.bin", size: 20 * 1024 * 1024, offset: 0, data: "" };
  const data = Buffer.alloc(512 * 1024).toString("base64");
  expect(decodeCommand({ ...command, data })).toBeDefined();
  expect(() => decodeCommand({ ...command, data: data + "AAAA" })).toThrow();
  expect(() => decodeCommand({ ...command, data: "a b" })).toThrow();
  expect(() => decodeCommand({ ...command, size: command.size + 1 })).toThrow();
});
