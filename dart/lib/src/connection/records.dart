/*
 * Copyright (c) 2025-present Mohamed Boudra
 * Licensed under the Apache License, Version 2.0 (see ts/PASEO-LICENSE).
 * 移植自 getpaseo/paseo 的 packages/relay/src/protected-records.ts。
 * Tenon 改动：改写为 Dart，只收发二进制帧，限制帧和分片尺寸，按固定布局校验每个分片。
 */
import 'dart:math';
import 'dart:typed_data';

import 'noise.dart';

const maxFrameBytes = 1024 * 1024;
const maxChunkBytes = 16 * 1024;
const _binary = 1;
const _first = 1;
const _final = 2;
const _headerBytes = 6;
const _prefixBytes = 2;
const _overhead = _prefixBytes + _headerBytes + tagBytes;

int _chunkCount(int bytes) => max(1, (bytes / maxChunkBytes).ceil());

int recordLength(int frameBytes) {
  if (frameBytes > maxFrameBytes) throw const NoiseProtocolException('invalid frame length');
  return frameBytes + _chunkCount(frameBytes) * _overhead;
}

int _flags(int index, int count) => (index == 0 ? _first : 0) | (index == count - 1 ? _final : 0);

/// 一帧对应一条二进制 WebSocket 消息，消息内的分片各用一个 nonce。
Uint8List encodeRecord(Uint8List frame, CipherState sender) {
  final record = Uint8List(recordLength(frame.length));
  final lengths = ByteData.sublistView(record);
  final count = _chunkCount(frame.length);
  var offset = 0;
  for (var i = 0; i < count; i++) {
    final start = i * maxChunkBytes;
    final data = Uint8List.sublistView(frame, start, min(start + maxChunkBytes, frame.length));
    final plaintext = Uint8List(_headerBytes + data.length)
      ..[0] = _binary
      ..[1] = _flags(i, count)
      ..setAll(_headerBytes, data);
    ByteData.sublistView(plaintext).setUint32(2, frame.length);
    final ciphertext = sender.encrypt(const [], plaintext);
    lengths.setUint16(offset, ciphertext.length);
    record.setAll(offset + _prefixBytes, ciphertext);
    offset += _prefixBytes + ciphertext.length;
  }
  return record;
}

/// 任一分片出错都必须关闭连接，绝不交付部分帧。
Uint8List decodeRecord(Uint8List record, CipherState receiver) {
  if (record.length < _overhead || record.length > recordLength(maxFrameBytes)) {
    throw const NoiseProtocolException('invalid record length');
  }
  final lengths = ByteData.sublistView(record);
  Uint8List? frame;
  var offset = 0;
  for (var i = 0; offset < record.length; i++) {
    if (offset + _prefixBytes > record.length) throw const NoiseProtocolException('truncated length');
    final size = lengths.getUint16(offset);
    offset += _prefixBytes;
    final dataBytes = size - tagBytes - _headerBytes;
    if (dataBytes < 0 || dataBytes > maxChunkBytes || offset + size > record.length) {
      throw const NoiseProtocolException('invalid chunk length');
    }
    final plaintext = receiver.decrypt(const [], Uint8List.sublistView(record, offset, offset + size));
    offset += size;
    final total = ByteData.sublistView(plaintext).getUint32(2);
    // 先用认证过的总长度核对整条消息，再分配内存。
    if (frame == null) {
      if (recordLength(total) != record.length) throw const NoiseProtocolException('record length mismatch');
      frame = Uint8List(total);
    }
    final start = i * maxChunkBytes;
    if (total != frame.length ||
        plaintext[0] != _binary ||
        plaintext[1] != _flags(i, _chunkCount(total)) ||
        dataBytes != min(maxChunkBytes, total - start)) {
      throw const NoiseProtocolException('invalid chunk header or size');
    }
    frame.setAll(start, Uint8List.sublistView(plaintext, _headerBytes));
  }
  return frame!;
}
