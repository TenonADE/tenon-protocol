import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const project = { type: "Project", id: "p", deviceId: "d", name: "p", path: "/p" };

it("项目头像的结果类型与命令对应，图标和头像不同时出现，委派来源不能使用", () => {
  const types = new Map<string, string>();
  for (const frame of exchange("project-avatar")) {
    if (frame.type === "Request") {
      types.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
    }
    if (frame.type !== "Response") continue;
    expect(frame.result.type).toBe(types.get(frame.requestId));
    if (frame.result.type === "Project") expect(frame.result.icon && frame.result.avatar).toBeUndefined();
  }
  const feature = { projectAvatars: true };
  expect(negotiatePeerFeatures(feature, feature).projectAvatars).toBe(true);
  expect(negotiatePeerFeatures(feature, { displaySettings: true }).projectAvatars).toBe(false);
});

it("头像和颜色可以单独设置和清除，格式不对时拒绝", () => {
  const update = { type: "UpdateProject", projectId: "p" };
  for (const change of [{ avatar: { type: "text", text: "👩🏽‍💻登" } }, { avatar: null }, { color: "not-yet-known" }, { color: null }]) {
    expect(decodeCommand({ ...update, ...change })).toStrictEqual({ ...update, ...change });
  }
  for (const wrong of [{ avatar: { type: "text" } }, { avatar: { type: "text", text: "x".repeat(33) } },
    { avatar: { type: "image", data: "<svg>" } }, { color: "#fff" }]) {
    expect(() => decodeCommand({ ...update, ...wrong })).toThrow();
  }
});

it("没有新字段的旧数据照常读取，图片只认内容标识", () => {
  expect(decodeEntity(project)).toStrictEqual(project);
  expect(() => decodeEntity({ ...project, avatar: { type: "image", id: "x" } })).toThrow();
});
