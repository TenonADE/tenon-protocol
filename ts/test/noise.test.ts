import { describe, expect, it } from "vitest";
import vectors from "../../fixtures/connection/cacophony.json" with { type: "json" };
import {
  CipherState,
  HandshakeState,
  NOISE_MAX_MESSAGE_BYTES,
  NoiseProtocolError,
  generateKeyPair,
  publicKeyOf,
} from "../src/connection/index.js";

const empty = new Uint8Array();
const bytes = (hex: string) => Buffer.from(hex, "hex");
const hex = (data: Uint8Array) => Buffer.from(data).toString("hex");

describe("Cacophony", () => {
  it.each(vectors)("$protocol_name", (v) => {
    const client = new HandshakeState({
      role: "initiator",
      staticSecretKey: bytes(v.init_static),
      remoteStatic: bytes(v.init_remote_static),
      prologue: bytes(v.init_prologue),
      ephemeralSecretKey: bytes(v.init_ephemeral),
      psk: v.init_psks && bytes(v.init_psks[0]),
    });
    const host = new HandshakeState({
      role: "responder",
      staticSecretKey: bytes(v.resp_static),
      prologue: bytes(v.resp_prologue),
      ephemeralSecretKey: bytes(v.resp_ephemeral),
      psk: v.resp_psks && bytes(v.resp_psks[0]),
    });
    const [first, second, ...records] = v.messages;
    expect(hex(client.writeMessage(bytes(first.payload)))).toBe(first.ciphertext);
    expect(hex(host.readMessage(bytes(first.ciphertext)))).toBe(first.payload);
    expect(hex(host.remoteStatic())).toBe(hex(publicKeyOf(bytes(v.init_static))));
    expect(hex(host.writeMessage(bytes(second.payload)))).toBe(second.ciphertext);
    expect(hex(client.readMessage(bytes(second.ciphertext)))).toBe(second.payload);
    expect(hex(client.remoteStatic())).toBe(v.init_remote_static);
    expect(hex(client.handshakeHash())).toBe(v.handshake_hash);
    expect(hex(host.handshakeHash())).toBe(v.handshake_hash);

    const a = client.split();
    const b = host.split();
    for (const [i, record] of records.entries()) {
      const [from, to] = i % 2 ? [b, a] : [a, b];
      expect(hex(from.send.encryptWithAd(empty, bytes(record.payload)))).toBe(record.ciphertext);
      expect(hex(to.receive.decryptWithAd(empty, bytes(record.ciphertext)))).toBe(record.payload);
    }
  });
});

function pair() {
  const host = generateKeyPair();
  return {
    client: new HandshakeState({
      role: "initiator", staticSecretKey: generateKeyPair().secretKey, remoteStatic: host.publicKey,
    }),
    host: new HandshakeState({ role: "responder", staticSecretKey: host.secretKey }),
  };
}

describe("Noise 状态", () => {
  it("限制方向、消息大小和 Split 时机", () => {
    const { client, host } = pair();
    expect(() => host.writeMessage(empty)).toThrow(NoiseProtocolError);
    expect(() => client.split()).toThrow(NoiseProtocolError);
    expect(() => client.writeMessage(new Uint8Array(NOISE_MAX_MESSAGE_BYTES))).toThrow(NoiseProtocolError);
    host.readMessage(client.writeMessage(empty));
    expect(() => client.writeMessage(empty)).toThrow(NoiseProtocolError);
    expect(() => client.remoteStatic()).toThrow(NoiseProtocolError);
    client.readMessage(host.writeMessage(empty));
    client.split();
    expect(() => client.split()).toThrow(NoiseProtocolError);
    expect(() => client.readMessage(empty)).toThrow(NoiseProtocolError);
  });

  it("拒绝低阶公钥或损坏的首包，失败后不暴露客户端身份也不能再握手", () => {
    for (const bad of ["key", "tag", "length"]) {
      const { client, host } = pair();
      const first = client.writeMessage(empty);
      const message = first.slice();
      if (bad === "key") message.fill(0, 0, 32);
      if (bad === "tag") message[message.length - 1] ^= 1;
      expect(() => host.readMessage(bad === "length" ? message.subarray(1) : message)).toThrow(NoiseProtocolError);
      expect(() => host.remoteStatic()).toThrow(NoiseProtocolError);
      expect(() => host.readMessage(first)).toThrow(NoiseProtocolError);
    }
  });

  it("校验失败不推进计数器，耗尽或清除后停止收发", () => {
    const last = (1n << 64n) - 2n;
    const send = new CipherState();
    const receive = new CipherState();
    const key = new Uint8Array(32);
    send.initializeKey(key, last);
    receive.initializeKey(key, last);
    const ciphertext = send.encryptWithAd(empty, empty);
    expect(() => receive.decryptWithAd(new Uint8Array([1]), ciphertext)).toThrow(NoiseProtocolError);
    expect(receive.nonce()).toBe(last);
    expect(receive.decryptWithAd(empty, ciphertext)).toEqual(empty);
    expect(() => receive.decryptWithAd(empty, ciphertext)).toThrow("nonce exhausted");
    expect(() => send.encryptWithAd(empty, empty)).toThrow("nonce exhausted");
    send.clear();
    expect(() => send.encryptWithAd(empty, empty)).toThrow(NoiseProtocolError);
  });
});
