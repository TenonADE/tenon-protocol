import { expect, it } from "vitest";
import { canUsePeerCommand, commandResultTypes, decodeCommand, decodeEntity, decodeItem, decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

const partner = { id: "p", name: "代码审查", runtimeId: "codex", config: {} };
const save = (change: object) => decodeCommand({ type: "SavePartner", partner: { ...partner, ...change } });

it("搭档的结果类型与命令对应，daemon 之间不能使用", () => {
  const types = new Map<string, string>();
  for (const frame of exchange("partners")) {
    if (frame.type === "Request") {
      types.set(frame.requestId, commandResultTypes[frame.command.type]);
      expect(canUsePeerCommand("full", frame.command)).toBe(false);
    }
    if (frame.type === "Response") expect(frame.result.type).toBe(types.get(frame.requestId));
  }
  expect(negotiatePeerFeatures({ partners: true }, { partners: true }).partners).toBe(true);
  expect(negotiatePeerFeatures({ partners: true }, {}).partners).toBe(false);
});

it("名字、描述和提示词有上限，名字不能换行或以空格开头结尾", () => {
  expect(save({ name: "a b", description: "x".repeat(300), instructions: "x".repeat(4000) })).toBeDefined();
  for (const wrong of [{ name: "" }, { name: " a" }, { name: "a\nb" }, { name: "x".repeat(41) }, { description: " " },
    { description: "x".repeat(301) }, { instructions: "x".repeat(4001) }, { runtimeId: "" }]) {
    expect(() => save(wrong)).toThrow();
  }
});

it("一台电脑最多 30 个搭档", () => {
  const list = (length: number) => Array.from({ length }, (_, i) => ({ ...partner, id: "p" + i, name: "搭档" + i }));
  for (const wrap of [(partners: object[]) => ({ type: "PartnersUpdated", partners }),
    (partners: object[]) => ({ type: "Response", requestId: "r", result: { type: "PartnerList", partners } })]) {
    expect(decodeMessage(wrap(list(30)))).toBeDefined();
    expect(() => decodeMessage(wrap(list(31)))).toThrow();
  }
});

it("派给搭档时不能同时指定其他电脑", () => {
  const command = { type: "Delegate", sessionId: "s", delegationId: "d", targetRuntimeId: "codex", canDelegate: false, task: "x", partnerId: "p" };
  expect(decodeCommand(command)).toStrictEqual(command);
  for (const wrong of [{ targetPeerId: "peer" }, { targetDeviceId: "mac" }, { sourceProjectId: "app" }, { fetch: false }]) {
    expect(() => decodeCommand({ ...command, ...wrong })).toThrow();
  }
});

it("子会话保存搭档快照，旧数据没有它也能读", () => {
  const session = { type: "Session", id: "s", projectId: "p", runtimeId: "r", kind: "main", readOnly: false, canDelegate: false, config: {} };
  for (const value of [session, { ...session, partner: { id: "p", name: "审查", instructions: "只看不改" } }]) {
    expect(decodeEntity(value)).toStrictEqual(value);
  }
});

it("用户消息可以 @ 搭档，不能为空或重复", () => {
  const partners = [{ id: "p", name: "审查" }];
  const send = { type: "SendTurn", sessionId: "s", text: "@审查" };
  const wrap = [(x: object) => ({ ...send, ...x }), (x: object) => ({ ...send, type: "SteerTurn", turnId: "t", ...x }),
    (x: object) => ({ type: "OpenTopic", sessionId: "s", message: { text: "@审查", ...x } })];
  for (const command of wrap) {
    expect(decodeCommand(command({ partners }))).toStrictEqual(command({ partners }));
    for (const wrong of [[], [{ id: "p" }], [...partners, { id: "p", name: "其他" }]]) {
      expect(() => decodeCommand(command({ partners: wrong }))).toThrow();
    }
  }
  const turn = { type: "Turn", id: "t", runId: "r", text: "@审查", config: {}, status: "running", partners };
  expect(decodeEntity(turn)).toStrictEqual(turn);
  const item = { type: "userMessage", id: "i", turnId: "t", status: "completed", text: "@审查", partners };
  expect(decodeItem(item)).toStrictEqual(item);
});
