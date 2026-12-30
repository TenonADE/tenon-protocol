import { describe, expect, it } from "vitest";
import vector from "../../fixtures/connection/tenon-v1.json" with { type: "json" };
import {
  MDNS_SERVICE_TYPE, PairingOffer, decodeConnectionPayload, derivePairingPsk,
  encodePairingLink, parseMdnsTxt, parsePairingLink, sharePairingLink,
} from "../src/connection/index.js";

const { link, deviceId, addresses } = vector;
const fields = parsePairingLink(link);
const pk = Buffer.from(fields.publicKey).toString("base64url");

describe("配对链接", () => {
  it("跨网分享只把邀请放在 HTTPS 片段，纯局域网保留原格式", () => {
    const url = sharePairingLink(vector.relay.link);
    expect(url.split("#")[0]).toBe("https://app.tenon.fans/pair");
    expect(parsePairingLink(url)).toEqual(parsePairingLink(vector.relay.link));
    expect(sharePairingLink(link)).toBe(link);
    for (const wrong of [url.replace(".fans", ".fans.invalid"), url + "#again", link.replace("tenon://pair?", "https://app.tenon.fans/pair#")]) {
      expect(() => parsePairingLink(wrong)).toThrow();
    }
  });
  it("编码固定链接并从 128 位秘密派生 PSK", () => {
    expect(fields).toEqual({
      deviceId, addresses,
      publicKey: new Uint8Array(Buffer.from(vector.hostPublicHex, "hex")),
      secret: new Uint8Array(Buffer.from(vector.secretHex, "hex")),
    });
    expect(encodePairingLink(fields)).toBe(link);
    expect(Buffer.from(derivePairingPsk(fields.secret)).toString("hex")).toBe(vector.pskHex);
    const named = { ...fields, deviceId: "实验室 + & = #", addresses: ["mac.local:65535"] };
    expect(parsePairingLink(encodePairingLink(named))).toEqual(named);
  });

  it("每次签发都生成独立的一次性秘密", () => {
    const a = new PairingOffer(fields);
    const b = new PairingOffer(fields);
    expect(parsePairingLink(a.link).secret).toHaveLength(16);
    expect(a.link).not.toBe(b.link);
    expect(a.psk).not.toEqual(b.psk);
  });

  it("拒绝歧义参数、非规范编码、空地址和非法主机或端口", () => {
    const base = link.split("&addr=")[0];
    for (const invalid of [
      link.replace("tenon", "https"), link.replace("v=1", "v=2"), link + "#fragment",
      link + "&id=x", link + "&v=1", link + "&pk=" + pk, link + "&extra=x",
      link.replace("host-lab", ""), link.replace("host-lab", "%00"), base,
      link.replace(pk, pk + "="), link.replace(pk, pk.slice(1)), link.replace("secret=", "secret=*"),
      link.replace("ODw&", "ODx&"), link.replace("&secret=", "&foo="),
    ]) {
      expect(() => parsePairingLink(invalid)).toThrow(TypeError);
    }
    for (const address of [
      "", "host", "a:0", "a:65536", "a:-1", "a:4.5", "user@a:443", "a:4/path", "ws://a:4",
      "foo..local:80", "127.1:80", "999.1.2.3:80", "::1:8080", "[:::1]:80",
    ]) {
      expect(() => parsePairingLink(base + "&addr=" + encodeURIComponent(address))).toThrow(TypeError);
    }
    expect(() => encodePairingLink({ ...fields, addresses: [] })).toThrow(TypeError);
    expect(() => derivePairingPsk(new Uint8Array(15))).toThrow(TypeError);
  });

  it("可以带 relay 和路由，此时允许没有地址", () => {
    const { url, routeId, link: full, relayOnlyLink } = vector.relay;
    const relay = { url, routeId };
    expect(parsePairingLink(full)).toEqual({ ...fields, relay });
    expect(encodePairingLink({ ...fields, relay })).toBe(full);
    expect(parsePairingLink(relayOnlyLink)).toEqual({ ...fields, addresses: [], relay });
    expect(encodePairingLink({ ...fields, addresses: [], relay })).toBe(relayOnlyLink);

    const route = "&route=" + routeId;
    for (const invalid of [
      link + "&relay=" + encodeURIComponent(url), link + route, full + route, full + "&relay=wss%3A%2F%2Fa",
      full.replace(route, "&route="), full.slice(0, -1), full.slice(0, -1) + "b", full.replace("rt-b", "rt-B"),
    ]) {
      expect(() => parsePairingLink(invalid), invalid).toThrow(TypeError);
    }
    const withRelay = (address: string) => link + "&relay=" + encodeURIComponent(address) + route;
    for (const address of ["wss://a", "wss://[2001:db8::1]:443", "ws://127.0.0.1:8787", "ws://localhost", "ws://[::1]:1"]) {
      expect(parsePairingLink(withRelay(address)).relay).toEqual({ url: address, routeId });
    }
    for (const address of vector.relay.invalidUrls) {
      expect(() => parsePairingLink(withRelay(address)), address).toThrow(TypeError);
      expect(() => encodePairingLink({ ...fields, relay: { url: address, routeId } }), address).toThrow(TypeError);
    }
  });
});

describe("mDNS TXT", () => {
  const txt = { v: "1", id: deviceId, name: "主机", pk };
  it("接受字符串或 UTF-8 字节，忽略未知字段", () => {
    expect(MDNS_SERVICE_TYPE).toBe("_tenon._tcp");
    expect(parseMdnsTxt({ ...txt, name: Buffer.from(txt.name), future: "x" })).toEqual({
      deviceId, name: txt.name, advertisedPublicKey: fields.publicKey,
    });
  });

  it("拒绝缺失、版本错误、非法 UTF-8、公钥错长或单项超过 255 字节", () => {
    for (const bad of [
      {}, { ...txt, v: "2" }, { ...txt, id: " " }, { ...txt, name: "" },
      { ...txt, pk: pk + "=" }, { ...txt, pk: pk.slice(0, -1) },
      { ...txt, name: "机".repeat(84) }, { ...txt, name: Uint8Array.of(0xff) },
    ]) {
      expect(() => parseMdnsTxt(bad)).toThrow(TypeError);
    }
  });
});

describe("连接载荷", () => {
  it("按 Schema 筛掉新增字段，未知标签、拒绝原因和非法版本都中止握手", () => {
    const client = JSON.parse(vector.clientPayload);
    expect(decodeConnectionPayload({ ...client, extra: true })).toEqual(client);
    for (const bad of [
      null, { type: "Other" }, { type: "HostHello", name: "Mac" },
      { type: "ConnectionReject", reason: "future" },
      { ...client, clientId: "" }, { ...client, versions: { min: 1, max: 1.1 } },
      { ...client, versions: { min: 2, max: 1 } },
    ]) {
      expect(() => decodeConnectionPayload(bad)).toThrow();
    }
  });
});
