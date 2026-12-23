import { expect, it } from "vitest";
import { decodeMessage, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("主机地址要求双方都支持，地址可以为空，relay 可以省略", () => {
  const feature = { hostRoutes: true };
  expect(negotiatePeerFeatures(feature, feature).hostRoutes).toBe(true);
  expect(negotiatePeerFeatures(feature, { heartbeat: true }).hostRoutes).toBe(false);
  expect(exchange("host-routes").slice(2).map(frame => frame.type)).toEqual(["HostRoutes", "HostRoutes", "HostRoutes"]);
  expect(() => decodeMessage({ type: "HostRoutes" })).toThrow();
  expect(() => decodeMessage({ type: "HostRoutes", addresses: [], relay: { url: "wss://relay.example.com" } })).toThrow();
});
