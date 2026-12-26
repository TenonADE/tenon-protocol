import { expect, it } from "vitest";
import { decodeCommand, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("官方辅助单独协商，开关必须明确发送，状态不含配对路由", () => {
  const feature = { directAssist: true };
  expect(negotiatePeerFeatures(feature, feature).directAssist).toBe(true);
  expect(negotiatePeerFeatures(feature, { directChannel: true }).directAssist).toBe(false);
  expect(JSON.stringify(exchange("direct-assist"))).not.toContain("routeId");
  expect(() => decodeCommand({ type: "SetDirectAssist" })).toThrow();
});

it("WebRTC 直连要求双方都支持，一问一答各带完整的 SDP", () => {
  const feature = { directChannel: true };
  expect(negotiatePeerFeatures(feature, feature).directChannel).toBe(true);
  expect(negotiatePeerFeatures(feature, { hostRoutes: true }).directChannel).toBe(false);
  expect(exchange("direct-channel").slice(2).map(frame => frame.type)).toEqual(["Request", "Response", "Request", "Error"]);
  for (const offer of [undefined, "", 1]) expect(() => decodeCommand({ type: "OpenDirectChannel", offer })).toThrow();
});
