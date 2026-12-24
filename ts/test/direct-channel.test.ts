import { expect, it } from "vitest";
import { decodeCommand, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("WebRTC 直连要求双方都支持，一问一答各带完整的 SDP", () => {
  const feature = { directChannel: true };
  expect(negotiatePeerFeatures(feature, feature).directChannel).toBe(true);
  expect(negotiatePeerFeatures(feature, { hostRoutes: true }).directChannel).toBe(false);
  expect(exchange("direct-channel").slice(2).map(frame => frame.type)).toEqual(["Request", "Response", "Request", "Error"]);
  for (const offer of [undefined, "", 1]) expect(() => decodeCommand({ type: "OpenDirectChannel", offer })).toThrow();
});
