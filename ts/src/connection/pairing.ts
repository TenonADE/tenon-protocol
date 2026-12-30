import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { randomBytes } from "@noble/hashes/utils.js";
import type { ConnectionRejectReason } from "../generated/connection.js";

export const DEFAULT_RELAY_URL = "wss://relay.tenon.fans";

export function normalizeRelayUrl(input: string) {
  const bare = input.trim().replace(/\/$/, "");
  const url = bare.includes("://") ? bare : "wss://" + bare;
  checkRelayUrl(url);
  return new URL(url).origin;
}

export const MDNS_SERVICE_TYPE = "_tenon._tcp";
const LINK_PREFIX = "tenon://pair?";
const WEB_PREFIX = "https://app.tenon.fans/pair#";
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

/** 主机所在的 relay 和它在那里的路由。 */
export interface PairingRelay {
  url: string;
  routeId: string;
}

export interface PairingLink {
  deviceId: string;
  publicKey: Uint8Array;
  secret: Uint8Array;
  /** 只有带 relay 时才可以为空。 */
  addresses: string[];
  relay?: PairingRelay;
}

function encodeBase64Url(bytes: Uint8Array, size: number): string {
  if (bytes.length !== size) throw new TypeError("invalid byte length");
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function decodeBase64Url(value: string, size: number): Uint8Array {
  if (value.length !== Math.ceil(size * 4 / 3) || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new TypeError("invalid base64url");
  }
  const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  if (encodeBase64Url(bytes, size) !== value) throw new TypeError("non-canonical base64url");
  return bytes;
}

function checkText(text: string): string {
  if (!text.trim() || /[\u0000-\u001f\u007f\ufffd]/u.test(text)) throw new TypeError("invalid device text");
  return text;
}

export function checkAddress(address: string): void {
  const match = /^(\[[0-9a-f:.]+\]|[a-z0-9.-]+):([1-9]\d{0,4})$/i.exec(address);
  if (!match || Number(match[2]) > 65535) throw new TypeError("invalid host:port");
  const host = match[1];
  // 交给 URL 校验 IPv4/IPv6，拒绝带路径、凭据或缩写 IPv4 的地址。
  const url = new URL("ws://" + address);
  if (!host.startsWith("[") && (url.hostname !== host.toLowerCase() || host.length > 253 ||
      host.split(".").some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))) {
    throw new TypeError("invalid hostname");
  }
}

/** 只接受 wss://<host>[:port]，本机回环地址也可以用 ws://。不带路径、凭据和末尾斜杠。 */
export function checkRelayUrl(url: string): void {
  const match = /^(wss?):\/\/((\[[^\]]*\]|[^:]*)(?::\d+)?)$/.exec(url);
  if (!match || (match[1] === "ws" && !["localhost", "127.0.0.1", "[::1]"].includes(match[3]!))) {
    throw new TypeError("invalid relay url");
  }
  checkAddress(match[2] === match[3] ? match[2] + ":443" : match[2]!);
}

export function checkRelay({ url, routeId }: PairingRelay): void {
  checkRelayUrl(url);
  // 32 字节哈希的 base32，最后一个字符只有 1 位有效。
  if (!/^rt-[a-z2-7]{51}[aq]$/.test(routeId)) throw new TypeError("invalid route id");
}

export function encodePairingLink(link: PairingLink): string {
  const query = new URLSearchParams({
    v: "1",
    id: checkText(link.deviceId),
    pk: encodeBase64Url(link.publicKey, 32),
    secret: encodeBase64Url(link.secret, 16),
  });
  if (!link.addresses.length && !link.relay) throw new TypeError("missing address");
  for (const address of link.addresses) {
    checkAddress(address);
    query.append("addr", address);
  }
  if (link.relay) {
    checkRelay(link.relay);
    query.set("relay", link.relay.url);
    query.set("route", link.relay.routeId);
  }
  return LINK_PREFIX + query;
}

/** 浏览器不向站点发送片段。纯局域网邀请仍交给原生客户端。 */
export function sharePairingLink(link: string) {
  if (link.startsWith(WEB_PREFIX)) return link;
  return parsePairingLink(link).relay ? WEB_PREFIX + link.slice(LINK_PREFIX.length) : link;
}

export function parsePairingLink(link: string): PairingLink {
  const web = link.startsWith(WEB_PREFIX);
  if (!web && !link.startsWith(LINK_PREFIX)) throw new TypeError("invalid pairing link");
  const payload = link.slice(web ? WEB_PREFIX.length : LINK_PREFIX.length);
  if (/[#\s]/u.test(payload)) throw new TypeError("invalid pairing link");
  const query = new URLSearchParams(payload);
  const addresses = query.getAll("addr");
  const relay = query.has("relay") ? { url: query.get("relay")!, routeId: query.get("route") ?? "" } : undefined;
  if (web && !relay) throw new TypeError("web pairing requires a relay");
  // 除 addr 外每个参数恰好出现一次，relay 和 route 一起出现或一起省略。
  if (query.size !== 4 + addresses.length + (relay ? 2 : 0) || !(addresses.length || relay) || query.get("v") !== "1") {
    throw new TypeError("invalid pairing parameters");
  }
  addresses.forEach(checkAddress);
  if (relay) checkRelay(relay);
  return {
    deviceId: checkText(query.get("id") ?? ""),
    publicKey: decodeBase64Url(query.get("pk") ?? "", 32),
    secret: decodeBase64Url(query.get("secret") ?? "", 16),
    addresses,
    ...(relay && { relay }),
  };
}

export function derivePairingPsk(secret: Uint8Array): Uint8Array {
  if (secret.length !== 16) throw new TypeError("invalid pairing secret");
  return hkdf(sha256, secret, new Uint8Array(), encoder.encode("tenon/pair/v1"), 32);
}

/** 由主机用户创建，同一链接的所有入站连接必须共享这个实例。 */
export class PairingOffer {
  readonly link: string;
  readonly expiresAt = Date.now() + 5 * 60_000;
  readonly psk: Uint8Array;
  #used = false;

  constructor(host: Omit<PairingLink, "secret">) {
    const secret = randomBytes(16);
    this.link = encodePairingLink({ ...host, secret });
    this.psk = derivePairingPsk(secret);
    secret.fill(0);
  }

  /** 首包认证和载荷校验通过后同步占用，不能在检查和占用之间等待。 */
  consume(): ConnectionRejectReason | undefined {
    if (this.#used) return "pairing_used";
    if (Date.now() >= this.expiresAt) return "pairing_expired";
    this.#used = true;
  }
}

/** 结果仅供发现。不能用这里的公钥覆盖配对时保存的公钥。 */
export function parseMdnsTxt(txt: Record<string, string | Uint8Array>) {
  function read(key: string): string {
    const value = txt[key];
    const text = typeof value === "string" ? value : decoder.decode(value);
    if (encoder.encode(text).length + key.length + 1 > 255) throw new TypeError("TXT entry too long");
    return checkText(text);
  }
  if (read("v") !== "1") throw new TypeError("unsupported TXT version");
  return { deviceId: read("id"), name: read("name"), advertisedPublicKey: decodeBase64Url(read("pk"), 32) };
}
