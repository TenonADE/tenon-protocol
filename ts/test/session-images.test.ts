import { expect, it } from "vitest";
import { commandResultTypes, decodeCommand, negotiatePeerFeatures } from "../src/index.js";

it("对话图片按路径或工具编号读取，只有路径能带回复编号，取原图需要版本", () => {
  const feature = { sessionImages: true };
  expect(negotiatePeerFeatures(feature, feature).sessionImages).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionImages).toBe(false);
  const base = { type: "ReadSessionImage", sessionId: "s" };
  expect(commandResultTypes.ReadSessionImage).toBe("SessionImageData");
  for (const args of [{ path: "pic.png" }, { path: "/tmp/a.png", replyId: "m" }, { itemId: "i" }, { itemId: "i", contentIndex: 0, version: "v", offset: 512 }]) {
    expect(decodeCommand({ ...base, ...args })).toMatchObject(args);
  }
  for (const args of [{}, { itemId: "i", replyId: "m" }, { path: "x", replyId: "" }, { path: "x", itemId: "i" }, { path: "x", contentIndex: 0 }, { itemId: "i", offset: 0 }, { path: "", version: "v" }]) {
    expect(() => decodeCommand({ ...base, ...args })).toThrow();
  }
});
