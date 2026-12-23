import { expect, it } from "vitest";
import { decodeCommand, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("relay 管理要求双方都支持，状态不含令牌", () => {
  const feature = { relayControl: true };
  expect(negotiatePeerFeatures(feature, feature).relayControl).toBe(true);
  expect(negotiatePeerFeatures(feature, { lanControl: true }).relayControl).toBe(false);
  const results = exchange("relay").filter(frame => frame.type === "Response");
  expect(results).toHaveLength(5);
  expect(JSON.stringify(results)).not.toContain("example-access-token");
  expect(() => decodeCommand({ type: "SetRelay" })).toThrow();
  expect(() => decodeCommand({ type: "SetRelay", enabled: true, accessToken: "" })).toThrow();
});
