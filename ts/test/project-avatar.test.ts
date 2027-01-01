import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const project = { type: "Project", id: "p", deviceId: "d", name: "p", path: "/p" };

it("项目头像的结果类型与命令对应，图标和头像不同时出现，委派来源不能使用", () => {
  const types = new Map<string, string>();
  for (const frame of [...exchange("project-avatar"), ...exchange("project-setup")]) {
    if (frame.type === "Request") {
      types.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand(frame.command)).toBe(false);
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

it("双方都支持项目设置才能用新命令，拒绝空目录和空来源", () => {
  const feature = { projectSetup: true };
  expect(negotiatePeerFeatures(feature, feature).projectSetup).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).projectSetup).toBe(false);
  expect(() => decodeCommand({ type: "CreateDirectory", parent: "/", name: "" })).toThrow();
  expect(() => decodeCommand({ type: "PreviewProject", path: "" })).toThrow();
  expect(() => decodeCommand({ type: "AddProject", path: "/p", settings: { avatarSource: "" } })).toThrow();
});

it("首次登记与编辑都能设置和清除背景，只接受约定的颜色", () => {
  expect(() => decodeCommand({ type: "UpdateProject", projectId: "p", expectedAvatarId: "bad", imageBackground: "dark" })).toThrow();
  const add = (settings: object) => ({ type: "AddProject", path: "/p", settings });
  const update = (change: object) => ({ type: "UpdateProject", projectId: "p", ...change });
  for (const command of [add, update]) {
    for (const settings of [{ letterColor: "violet", imageBackground: "dark" }, { letterColor: null, imageBackground: null }]) {
      expect(decodeCommand(command(settings))).toEqual(command(settings));
    }
    expect(decodeCommand(command({ letterColor: "red" }))).toBeUndefined();
    expect(decodeCommand(command({ imageBackground: "violet" }))).toBeUndefined();
  }
});

it("项目形状与无背景可独立设置，形状枚举保持封闭以兼容旧端", () => {
  const add = (settings: object) => ({ type: "AddProject", path: "/p", settings });
  const edit = (change: object) => ({ type: "UpdateProject", projectId: "p", ...change });
  for (const avatarShape of ["circle", "roundedSquare", "octagon"]) {
    expect(decodeEntity({ ...project, avatarShape })).toEqual({ ...project, avatarShape });
    for (const command of [add, edit]) expect(decodeCommand(command({ avatarShape }))).toEqual(command({ avatarShape }));
  }
  for (const command of [add, edit]) {
    for (const avatarShape of ["triangle", "none"]) expect(decodeCommand(command({ avatarShape }))).toBeUndefined();
    for (const avatarNoBackground of [true, false]) {
      expect(decodeCommand(command({ avatarNoBackground }))).toEqual(command({ avatarNoBackground }));
    }
  }
  expect(decodeEntity({ ...project, avatarNoBackground: true })).toEqual({ ...project, avatarNoBackground: true });
  const feature = { avatarNoBackground: true };
  expect(negotiatePeerFeatures(feature, feature).avatarNoBackground).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).avatarNoBackground).toBe(false);
});
