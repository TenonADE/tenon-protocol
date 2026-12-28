import { expect, it } from "vitest";
import sample from "../../fixtures/valid/feedback.json" with { type: "json" };
import { decodeFeedbackSubmission, FEEDBACK_MAX_FILES, FEEDBACK_MAX_FILE_BYTES } from "../src/feedback.js";

const { client, files: [file] } = sample;

it("反馈允许只传文字和客户端信息，正文和联系方式按 Unicode 码点计数", () => {
  expect(decodeFeedbackSubmission(sample)).toStrictEqual(sample);
  const text = "🙂".repeat(10000);
  expect(decodeFeedbackSubmission({ client, text, contact: "a".repeat(200) }).text).toBe(text);
  for (const change of [
    { text: "" }, { text: text + "!" }, { contact: "a".repeat(201) }, { client: { ...client, platform: "web" } },
    { client: { ...client, os: undefined } }, { context: { page: "a".repeat(201) } }, { id: file.id },
  ]) {
    expect(() => decodeFeedbackSubmission({ ...sample, ...change })).toThrow(TypeError);
  }
});

it("校验附件数量、UUID v4、种类和各自的字节上限", () => {
  const read = (...files: object[]) => decodeFeedbackSubmission({ ...sample, files });
  expect(FEEDBACK_MAX_FILES).toBe(8);
  const files = Array.from({ length: FEEDBACK_MAX_FILES }, () => ({ ...file, id: crypto.randomUUID() }));
  expect(read(...files).files).toEqual(files);
  expect(() => read(...files, file)).toThrow();
  expect(FEEDBACK_MAX_FILE_BYTES).toEqual({ image: 10 << 20, video: 50 << 20, log: 2 << 20 });
  for (const [kind, size] of Object.entries(FEEDBACK_MAX_FILE_BYTES)) {
    const entry = { ...file, kind, size };
    expect(read(entry).files).toEqual([entry]);
    expect(() => read({ ...entry, size: size + 1 })).toThrow();
  }
  for (const change of [{ id: file.id.replace("-4", "-1") }, { kind: "audio" }, { size: 0 }, { size: 1.5 }]) {
    expect(() => read({ ...file, ...change })).toThrow();
  }
});
