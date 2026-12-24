import { expect, it } from "vitest";
import { decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("主机地址要求双方都支持，地址可以为空，relay 和 stunAddress 可以省略", () => {
  const feature = { hostRoutes: true };
  expect(negotiatePeerFeatures(feature, feature).hostRoutes).toBe(true);
  expect(negotiatePeerFeatures(feature, { heartbeat: true }).hostRoutes).toBe(false);
  const routes = exchange("host-routes").slice(2).map(frame => decodeMessage(frame));
  expect(routes.map(frame => frame.type === "HostRoutes" && frame.relay?.stunAddress)).toEqual([undefined, "203.0.113.10", undefined, undefined]);
  expect(() => decodeMessage({ type: "HostRoutes" })).toThrow();
  expect(() => decodeMessage({ type: "HostRoutes", addresses: [], relay: { url: "wss://relay.example.com" } })).toThrow();
});

it("其他电脑的 daemon 用同一能力接收地址，旧 daemon 不声明时不启用", () => {
  const daemon = { peerBinding: true, remoteDelegation: true, delegationSync: true, remoteAttention: true };
  const current = { ...daemon, hostRoutes: true, heartbeat: true };
  expect(negotiatePeerFeatures(current, current)).toMatchObject(current);
  for (const [a, b] of [[current, daemon], [daemon, current]]) {
    expect(negotiatePeerFeatures(a, b)).toMatchObject({ ...daemon, hostRoutes: false, heartbeat: false });
  }
});
