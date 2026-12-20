import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { randomBytes } from "@noble/hashes/utils.js";
import type { ConnectionRejectReason } from "../generated/connection.js";

export const MDNS_SERVICE_TYPE = "_tenon._tcp";
const LINK_PREFIX = "tenon://pair?";
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export interface PairingLink {
  deviceId: string;
  publicKey: Uint8Array;
  secret: Uint8Array;
  addresses: string[];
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

export function encodePairingLink(link: PairingLink): string {
  const query = new URLSearchParams({
    v: "1",
    id: checkText(link.deviceId),
    pk: encodeBase64Url(link.publicKey, 32),
    secret: encodeBase64Url(link.secret, 16),
  });
  if (!link.addresses.length) throw new TypeError("missing address");
  for (const address of link.addresses) {
    checkAddress(address);
    query.append("addr", address);
  }
  return LINK_PREFIX + query;
}

export function parsePairingLink(link: string): PairingLink {
  if (!link.startsWith(LINK_PREFIX) || /[#\s]/u.test(link)) throw new TypeError("invalid pairing link");
  const query = new URLSearchParams(link.slice(LINK_PREFIX.length));
  const addresses = query.getAll("addr");
  // 除 addr 外每个参数恰好出现一次。
  if (query.size !== 4 + addresses.length || !addresses.length || query.get("v") !== "1") {
    throw new TypeError("invalid pairing parameters");
  }
  addresses.forEach(checkAddress);
  return {
    deviceId: checkText(query.get("id") ?? ""),
    publicKey: decodeBase64Url(query.get("pk") ?? "", 32),
    secret: decodeBase64Url(query.get("secret") ?? "", 16),
    addresses,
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
