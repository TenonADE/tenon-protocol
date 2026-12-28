import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("项目插件整体替换，空列表清除，委派来源不能修改", () => {
  const types = new Map<string, string>();
  for (const frame of exchange("project-plugins")) {
    if (frame.type === "Request") {
      types.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(types.get(frame.requestId));
  }
  const update = { type: "UpdateProject", projectId: "app" };
  expect(decodeCommand({ ...update, pluginIds: [] })).toStrictEqual({ ...update, pluginIds: [] });
  for (const pluginIds of [null, "memory", [""]]) expect(() => decodeCommand({ ...update, pluginIds })).toThrow();
});

it("双方都支持才能修改项目插件", () => {
  const feature = { projectPlugins: true };
  expect(negotiatePeerFeatures(feature, feature).projectPlugins).toBe(true);
  expect(negotiatePeerFeatures(feature, { plugins: true, displaySettings: true }).projectPlugins).toBe(false);
});
