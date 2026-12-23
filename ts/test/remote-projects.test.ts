import { expect, it } from "vitest";
import { canUsePeerCommand, decodeCommand, negotiatePeerFeatures, type Command } from "../src/index.js";
import { exchange, log } from "./fixtures.js";

const peerId = JSON.parse(JSON.stringify(log("exchanges/remote-projects")[3])).result.computers[0].peerId;

it("其他电脑的项目和会话按能力位协商，只读授权也能查询", () => {
  const frames = exchange("remote-projects");
  const feature = { remoteProjects: true };
  expect(negotiatePeerFeatures(feature, feature).remoteProjects).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).remoteProjects).toBe(false);
  const commands = frames.flatMap(frame => frame.type === "Request" ? [frame.command] : []);
  const allowed = (command: Command) => canUsePeerCommand("read-only", command);
  expect(commands.filter(allowed).map(command => command.type)).toEqual(
    ["ListPeerProjects", "ListPeerSessions", "ReadPeerSession", "ResolveDelegationTarget"]);
});

it("远端项目须指明电脑，且不能重复或替代本机项目", () => {
  const project = { peerId, projectId: "api" };
  const create = (binding: object) => () => decodeCommand({ type: "CreateSession", runtimeId: "r", projectId: "p",
    plugins: [{ pluginId: "super-agent", ...binding }] });
  expect(create({ projectIds: ["p"], remoteProjects: [project] })).not.toThrow();
  expect(create({ remoteProjects: [project] })).not.toThrow();
  for (const binding of [{ projectIds: ["p"], remoteProjects: [] },
    { projectIds: ["p"], remoteProjects: [project, { ...project, name: "again" }] },
    { projectIds: ["p"], remoteProjects: [{ projectId: "api" }] }]) expect(create(binding)).toThrow();
  expect(() => decodeCommand({ type: "ListDelegationTargets", sessionId: "s", projectId: "api" })).toThrow();
  const base = { type: "Branch", value: "main" };
  for (const fields of [{ head: true }, { head: true, projectId: "api", base }]) {
    expect(() => decodeCommand({ type: "ResolveDelegationTarget", ...fields })).toThrow();
  }
  const turn = { type: "SendTurn", sessionId: "s", text: "go" };
  for (const remoteReferences of [[], [{ sessionId: "b" }]]) {
    expect(() => decodeCommand({ ...turn, remoteReferences })).toThrow();
  }
});
