import { describe, expect, it } from "vitest";
import {
  CipherState, MAX_CHUNK_DATA_BYTES, MAX_FRAME_BYTES, NoiseProtocolError,
  decodeProtectedRecord, encodeProtectedRecord, protectedRecordByteLength,
} from "../src/connection/index.js";

function keyed() {
  const cipher = new CipherState();
  cipher.initializeKey(new Uint8Array(32));
  return cipher;
}

const chunk = MAX_CHUNK_DATA_BYTES;
const one = protectedRecordByteLength(chunk);
const frame = Buffer.alloc(chunk * 2 + 1, 42);

describe("protected records", () => {
  it.each([0, 1, chunk - 1, chunk, chunk + 1, chunk * 3, 1024 * 1024])("往返 %i 字节", (length) => {
    const send = keyed();
    const receive = keyed();
    const data = Buffer.alloc(length, "Tenon");
    const record = encodeProtectedRecord(data, send);
    const chunks = Math.max(1, Math.ceil(length / 16384));
    expect(record.length).toBe(length + chunks * 24);
    expect(send.nonce()).toBe(BigInt(chunks));
    const buffer = Buffer.concat([Buffer.from([0]), record]).subarray(1);
    expect(data.equals(decodeProtectedRecord(buffer, receive))).toBe(true);
    expect(receive.nonce()).toBe(send.nonce());
  });

  it("拒绝过大、截断、拼接、乱序、重放及篡改", () => {
    const send = keyed();
    const first = encodeProtectedRecord(frame, send);
    const second = encodeProtectedRecord(frame, send);
    const tampered = first.slice();
    tampered[one + 3] ^= 1;
    for (const bad of [
      new Uint8Array(), first.subarray(0, one), first.subarray(0, -1),
      Buffer.concat([first, second]), second, tampered,
      Buffer.concat([first.subarray(one, 2 * one), first.subarray(0, one), first.subarray(2 * one)]),
      new Uint8Array(protectedRecordByteLength(MAX_FRAME_BYTES) + 1),
    ]) {
      expect(() => decodeProtectedRecord(bad, keyed())).toThrow(NoiseProtocolError);
    }
    const receive = keyed();
    decodeProtectedRecord(first, receive);
    expect(() => decodeProtectedRecord(first, receive)).toThrow(NoiseProtocolError);
    expect(() => encodeProtectedRecord(new Uint8Array(MAX_FRAME_BYTES + 1), send)).toThrow(NoiseProtocolError);
    expect(() => decodeProtectedRecord(first, new CipherState())).toThrow(NoiseProtocolError);
  });

  it("即使认证通过，也拒绝错误的类型、标志、总长度和分片边界", () => {
    for (const [kind, flags, total, size] of [
      [0, 3, 1, 1], [1, 7, 1, 1], [1, 1, 1, 1], [1, 2, 1, 1],
      [1, 3, 0xffffffff, 1], [1, 3, 5, 1], [1, 3, chunk + 1, chunk + 1],
    ]) {
      const plaintext = Buffer.alloc(6 + size);
      plaintext.set([kind, flags]);
      plaintext.writeUInt32BE(total, 2);
      const ciphertext = keyed().encryptWithAd(new Uint8Array(), plaintext);
      const prefix = Buffer.alloc(2);
      prefix.writeUInt16BE(ciphertext.length);
      expect(() => decodeProtectedRecord(Buffer.concat([prefix, ciphertext]), keyed())).toThrow(NoiseProtocolError);
    }
  });
});
