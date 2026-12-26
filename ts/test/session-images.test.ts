import { expect, it } from "vitest";
import { commandResultTypes, decodeCommand, negotiatePeerFeatures } from "../src/index.js";

it("对话图片只接受工作区路径或已保存的工具编号，取原图需要版本", () => {
  const feature = { sessionImages: true };
  expect(negotiatePeerFeatures(feature, feature).sessionImages).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).sessionImages).toBe(false);
  const base = { type: "ReadSessionImage", sessionId: "s" };
  expect(commandResultTypes.ReadSessionImage).toBe("SessionImageData");
  for (const args of [{ path: "pic.png" }, { itemId: "i" }, { itemId: "i", contentIndex: 0, version: "v", offset: 512 }]) {
    expect(decodeCommand({ ...base, ...args })).toMatchObject(args);
  }
  for (const args of [{}, { path: "x", itemId: "i" }, { path: "x", contentIndex: 0 }, { itemId: "i", offset: 0 }, { path: "", version: "v" }]) {
    expect(() => decodeCommand({ ...base, ...args })).toThrow();
  }
});
