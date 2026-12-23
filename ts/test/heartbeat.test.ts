import { expect, it } from "vitest";
import { negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";

it("心跳要求双方都支持，消息只有类型", () => {
  const feature = { heartbeat: true };
  expect(negotiatePeerFeatures(feature, feature).heartbeat).toBe(true);
  expect(negotiatePeerFeatures(feature, { snapshotPaging: true }).heartbeat).toBe(false);
  expect(exchange("heartbeat").slice(2)).toEqual([{ type: "Ping" }, { type: "Pong" }]);
});
