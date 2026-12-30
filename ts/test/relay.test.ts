import { expect, it } from "vitest";
import { decodeCommand, decodeEvent, negotiatePeerFeatures } from "../src/index.js";
import { exchange } from "./fixtures.js";
import { parseRelayCredential, relayBackup } from "../src/connection/index.js";

it("仅协商本机登记能力后可申请和备份，区分一次性领取码与长期密钥", () => {
  const features = { relayEnrollment: true, relayControl: true, relayService: true };
  expect(negotiatePeerFeatures(features, features).relayEnrollment).toBe(true);
  expect(negotiatePeerFeatures(features, { relayEnrollment: true }).relayEnrollment).toBe(false);
  const last = exchange("relay-enrollment").at(-1);
  if (last?.type !== "Response" || last.result.type !== "RelayKeyBackup") throw new Error("missing backup");
  const { url, accessToken } = last.result;
  expect(parseRelayCredential(relayBackup(last.result))).toEqual({ type: "SetRelay", enabled: true, url, full: true, accessToken });
  const claim = parseRelayCredential("tenon-relay:claim:" + url + "#" + accessToken);
  expect(claim).toEqual({ type: "SetRelay", enabled: true, url, claimCode: accessToken });
  expect(() => decodeCommand({ ...claim, claimCode: "short" })).toThrow();
  expect(decodeCommand({ type: "CreatePairingOffer", crossNetwork: true })).toMatchObject({ crossNetwork: true });
  expect(() => decodeCommand({ type: "CreatePairingOffer", crossNetwork: "other" })).toThrow();
  for (const invalid of ["ws://example.com", "wss://user@relay.example.com", url + "/admin", url + "?bad"]) {
    expect(() => parseRelayCredential("tenon-relay:claim:" + invalid + "#" + accessToken)).toThrow();
  }
});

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

it("中继能力必须协商，开关和实际档位分开", () => {
  expect(negotiatePeerFeatures({ relayService: true }, {}).relayService).toBe(false);
  expect(exchange("relay-service").at(-1)).toMatchObject({ result: { full: true, tier: "ordinary" } });
  expect(() => decodeCommand({ type: "SetRelay", enabled: true, full: 1 })).toThrow();
});

it("域名使用 WSS 默认入口，不能夹带密码、路径或查询参数", async () => {
  const { normalizeRelayUrl } = await import("../src/connection/index.js");
  expect(normalizeRelayUrl(" relay.example.com ")).toBe("wss://relay.example.com");
  expect(normalizeRelayUrl("wss://Relay.example.com:443/")).toBe("wss://relay.example.com");
  for (const text of ["ws://example.com", "x@y.com", "https://example.com", "example.com/a", "example.com?q=1"]) {
    expect(() => normalizeRelayUrl(text)).toThrow();
  }
});

it("普通中转省略命令输出时只保留序号，其他字段不得借此发送空增量", () => {
  const event = { type: "ItemDelta", sessionId: "s", seq: 2, itemId: "i", field: "output", delta: "" };
  expect(() => decodeEvent(event)).toThrow();
  expect(decodeEvent({ ...event, outputOmitted: true })).toMatchObject({ seq: 2, outputOmitted: true });
  expect(() => decodeEvent({ ...event, outputOmitted: true, field: "text" })).toThrow();
});
