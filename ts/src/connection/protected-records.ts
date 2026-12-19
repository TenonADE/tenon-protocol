/*
 * Copyright (c) 2025-present Mohamed Boudra
 * Licensed under the Apache License, Version 2.0 (see ts/PASEO-LICENSE).
 * 移植自 getpaseo/paseo 的 packages/relay/src/protected-records.ts。
 * Tenon 改动：只收发二进制帧，限制帧和分片尺寸，按固定布局校验每个分片。
 */
import { NOISE_TAG_BYTES, NoiseProtocolError } from "./cipher-state.js";
import type { CipherState } from "./cipher-state.js";

export const MAX_FRAME_BYTES = 1024 * 1024;
export const MAX_CHUNK_DATA_BYTES = 16 * 1024;
const BINARY = 1;
const FIRST = 1;
const FINAL = 2;
const HEADER_BYTES = 6;
const PREFIX_BYTES = 2;
const OVERHEAD = PREFIX_BYTES + HEADER_BYTES + NOISE_TAG_BYTES;
const EMPTY_AD = new Uint8Array();

function chunkCount(bytes: number): number {
  return Math.max(1, Math.ceil(bytes / MAX_CHUNK_DATA_BYTES));
}

export function protectedRecordByteLength(frameBytes: number): number {
  if (!Number.isInteger(frameBytes) || frameBytes < 0 || frameBytes > MAX_FRAME_BYTES) {
    throw new NoiseProtocolError("invalid frame length");
  }
  return frameBytes + chunkCount(frameBytes) * OVERHEAD;
}

function flags(index: number, count: number): number {
  return (index === 0 ? FIRST : 0) | (index === count - 1 ? FINAL : 0);
}

/** 一帧对应一条二进制 WebSocket 消息，消息内的分片各用一个 nonce。 */
export function encodeProtectedRecord(frame: Uint8Array, sender: CipherState): Uint8Array {
  if (!sender.hasKey()) throw new NoiseProtocolError("missing transport key");
  const record = new Uint8Array(protectedRecordByteLength(frame.length));
  const lengths = new DataView(record.buffer);
  const count = chunkCount(frame.length);
  let offset = 0;
  for (let i = 0; i < count; i++) {
    const start = i * MAX_CHUNK_DATA_BYTES;
    const data = frame.subarray(start, start + MAX_CHUNK_DATA_BYTES);
    const plaintext = new Uint8Array(HEADER_BYTES + data.length);
    plaintext[0] = BINARY;
    plaintext[1] = flags(i, count);
    new DataView(plaintext.buffer).setUint32(2, frame.length);
    plaintext.set(data, HEADER_BYTES);
    const ciphertext = sender.encryptWithAd(EMPTY_AD, plaintext);
    lengths.setUint16(offset, ciphertext.length);
    record.set(ciphertext, offset + PREFIX_BYTES);
    offset += PREFIX_BYTES + ciphertext.length;
  }
  return record;
}

/** 任一分片出错都必须关闭通道，绝不交付部分帧。 */
export function decodeProtectedRecord(record: Uint8Array, receiver: CipherState): Uint8Array {
  if (!receiver.hasKey()) throw new NoiseProtocolError("missing transport key");
  if (record.length < OVERHEAD || record.length > protectedRecordByteLength(MAX_FRAME_BYTES)) {
    throw new NoiseProtocolError("invalid record length");
  }
  const lengths = new DataView(record.buffer, record.byteOffset, record.byteLength);
  let frame: Uint8Array | undefined;
  let offset = 0;
  for (let i = 0; offset < record.length; i++) {
    if (offset + PREFIX_BYTES > record.length) throw new NoiseProtocolError("truncated length");
    const size = lengths.getUint16(offset);
    offset += PREFIX_BYTES;
    const dataBytes = size - NOISE_TAG_BYTES - HEADER_BYTES;
    if (dataBytes < 0 || dataBytes > MAX_CHUNK_DATA_BYTES || offset + size > record.length) {
      throw new NoiseProtocolError("invalid chunk length");
    }
    const plaintext = receiver.decryptWithAd(EMPTY_AD, record.subarray(offset, offset + size));
    offset += size;
    const total = new DataView(plaintext.buffer, plaintext.byteOffset, plaintext.byteLength).getUint32(2);
    // 先用认证过的总长度核对整条消息，再分配内存。
    if (!frame) {
      if (protectedRecordByteLength(total) !== record.length) throw new NoiseProtocolError("record length mismatch");
      frame = new Uint8Array(total);
    }
    const start = i * MAX_CHUNK_DATA_BYTES;
    if (total !== frame.length || plaintext[0] !== BINARY || plaintext[1] !== flags(i, chunkCount(total)) ||
        dataBytes !== Math.min(MAX_CHUNK_DATA_BYTES, total - start)) {
      throw new NoiseProtocolError("invalid chunk header or size");
    }
    frame.set(plaintext.subarray(HEADER_BYTES), start);
  }
  return frame!;
}
