import { expect, it } from "vitest";
import { decodeCommand, negotiatePeerFeatures, type RegisterPeerTarget } from "../src/index.js";
import { exchange } from "./fixtures.js";

const targets = (name: string) => exchange(name).flatMap(frame =>
  frame.type === "Request" && frame.command.type === "RegisterPeerTarget" ? [frame.command] : []);

it("登记其他电脑时可以同时带地址和 relay，也可以只带一种", () => {
  const [both, relayOnly, directOnly] = targets("peer-relay") as [RegisterPeerTarget, RegisterPeerTarget, RegisterPeerTarget];
  expect(both.addresses).toHaveLength(1);
  expect(both.relay).toBeDefined();
  expect(relayOnly).toMatchObject({ addresses: [], relay: both.relay });
  expect(directOnly).not.toHaveProperty("relay");
  expect(() => decodeCommand({ ...directOnly, addresses: [] })).toThrow(TypeError);
  expect(() => decodeCommand({ ...both, addresses: undefined })).toThrow(TypeError);
  expect(decodeCommand({ ...both, relay: { ...both.relay, future: true } })).toStrictEqual(both);
});

it("旧格式照常解码，不补 relay", () => {
  const [old] = targets("peers-normal");
  expect(decodeCommand(old)).toStrictEqual(old);
  expect(old).not.toHaveProperty("relay");
});

it("本机 daemon 没有声明 peerRelay 时不启用，relayControl 不能代替", () => {
  const feature = { peerRelay: true };
  expect(negotiatePeerFeatures(feature, feature).peerRelay).toBe(true);
  expect(negotiatePeerFeatures(feature, { relayControl: true }).peerRelay).toBe(false);
});
