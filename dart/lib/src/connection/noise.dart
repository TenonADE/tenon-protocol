/*
 * Copyright (c) 2025-present Mohamed Boudra
 * Licensed under the Apache License, Version 2.0 (see ts/PASEO-LICENSE).
 * CipherState 和 SymmetricState 移植自 getpaseo/paseo 的 packages/relay/src/noise/。
 * Tenon 改动：改写为 Dart，支持 PSK 和三路派生，校验密钥，清除后禁止继续收发。
 */
import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:crypto/crypto.dart' show Hmac, sha256;
import 'package:cryptography/cryptography.dart' hide Hmac;
import 'package:cryptography/dart.dart';

const keyBytes = 32;
const tagBytes = 16;
const _maxMessageBytes = 65535;

final class NoiseProtocolException implements Exception {
  const NoiseProtocolException(this.message);

  final String message;

  @override
  String toString() => 'NoiseProtocolException: $message';
}

Uint8List generateSecretKey() {
  final random = Random.secure();
  return Uint8List.fromList([for (var i = 0; i < keyBytes; i++) random.nextInt(256)]);
}

Uint8List publicKeyOf(Uint8List secretKey) => _dh(secretKey, Uint8List(keyBytes)..[0] = 9);

Uint8List _dh(Uint8List secret, Uint8List remote) {
  if (secret.length != keyBytes || remote.length != keyBytes) {
    throw const NoiseProtocolException('invalid key length');
  }
  // 计算只用到私钥，公钥字段是这个接口要求的占位。
  final pair = SimpleKeyPairData(
    secret,
    publicKey: SimplePublicKey(Uint8List(keyBytes), type: KeyPairType.x25519),
    type: KeyPairType.x25519,
  );
  final shared =
      DartX25519().sharedSecretSync(
            keyPairData: pair,
            remotePublicKey: SimplePublicKey(remote, type: KeyPairType.x25519),
          )
          as SecretKeyData;
  final bytes = Uint8List.fromList(shared.bytes);
  if (bytes.every((byte) => byte == 0)) throw const NoiseProtocolException('invalid X25519 public key');
  return bytes;
}

/// HKDF-SHA256，返回 [count] 个 32 字节的密钥。
List<Uint8List> hkdf(List<int> salt, List<int> input, int count, [List<int> info = const []]) {
  final hmac = Hmac(sha256, Hmac(sha256, salt).convert(input).bytes);
  final keys = <Uint8List>[];
  for (var i = 1; i <= count; i++) {
    keys.add(Uint8List.fromList(hmac.convert([if (keys.isNotEmpty) ...keys.last, ...info, i]).bytes));
  }
  return keys;
}

/// Noise §5.1，ChaChaPoly 的 nonce 为 4 个零字节和 64 位小端计数器。
final class CipherState {
  static final _cipher = DartChacha20.poly1305Aead();

  Uint8List? _key;
  int _counter = 0;

  int get counter => _counter;

  void initializeKey(Uint8List key) {
    if (key.length != keyBytes) throw const NoiseProtocolException('invalid cipher key');
    _key = Uint8List.fromList(key);
    _counter = 0;
  }

  Uint8List encrypt(List<int> ad, List<int> plaintext) {
    final box = _cipher.encryptSync(plaintext, secretKey: _secretKey(), nonce: _nonce(), aad: ad);
    _counter++;
    return Uint8List.fromList([...box.cipherText, ...box.mac.bytes]);
  }

  /// 只有认证成功才推进接收计数器。
  Uint8List decrypt(List<int> ad, Uint8List ciphertext) {
    final key = _secretKey();
    final end = ciphertext.length - tagBytes;
    if (end < 0) throw const NoiseProtocolException('authentication failed');
    final box = SecretBox(
      Uint8List.sublistView(ciphertext, 0, end),
      nonce: _nonce(),
      mac: Mac(Uint8List.sublistView(ciphertext, end)),
    );
    final List<int> plaintext;
    try {
      plaintext = _cipher.decryptSync(box, secretKey: key, aad: ad);
    } on SecretBoxAuthenticationError {
      throw const NoiseProtocolException('authentication failed');
    }
    _counter++;
    return Uint8List.fromList(plaintext);
  }

  SecretKeyData _secretKey() {
    final key = _key;
    if (key == null) throw const NoiseProtocolException('missing cipher key');
    return SecretKeyData(key);
  }

  // Web 上没有 64 位整数，分两半写入。
  Uint8List _nonce() {
    final bytes = ByteData(12)
      ..setUint32(4, _counter % 0x100000000, Endian.little)
      ..setUint32(8, _counter ~/ 0x100000000, Endian.little);
    return bytes.buffer.asUint8List();
  }

  void clear() {
    _key?.fillRange(0, keyBytes, 0);
    _key = null;
  }
}

/// Noise §5.2，HKDF 的 salt 是 chaining key，info 为空。
final class _SymmetricState {
  _SymmetricState(String protocolName) {
    final name = utf8.encode(protocolName);
    _hash = name.length <= keyBytes
        ? (Uint8List(keyBytes)..setAll(0, name))
        : Uint8List.fromList(sha256.convert(name).bytes);
    _chainingKey = Uint8List.fromList(_hash);
  }

  final _cipher = CipherState();
  late Uint8List _chainingKey;
  late Uint8List _hash;

  void mixHash(List<int> data) {
    _hash = Uint8List.fromList(sha256.convert([..._hash, ...data]).bytes);
  }

  void mixKey(List<int> input) {
    final [chainingKey, key] = hkdf(_chainingKey, input, 2);
    _chainingKey = chainingKey;
    _cipher.initializeKey(key);
  }

  void mixKeyAndHash(List<int> input) {
    final [chainingKey, hash, key] = hkdf(_chainingKey, input, 3);
    _chainingKey = chainingKey;
    mixHash(hash);
    _cipher.initializeKey(key);
  }

  Uint8List encryptAndHash(List<int> plaintext) {
    final ciphertext = _cipher.encrypt(_hash, plaintext);
    mixHash(ciphertext);
    return ciphertext;
  }

  Uint8List decryptAndHash(Uint8List ciphertext) {
    final plaintext = _cipher.decrypt(_hash, ciphertext);
    mixHash(ciphertext);
    return plaintext;
  }

  (CipherState, CipherState) split() {
    final [first, second] = hkdf(_chainingKey, const [], 2);
    return (CipherState()..initializeKey(first), CipherState()..initializeKey(second));
  }

  void clear() {
    _chainingKey.fillRange(0, keyBytes, 0);
    _cipher.clear();
  }
}

enum _Step { write, read, split, closed }

/// Noise IK / IKpsk1 的发起方。双方各写一条消息。
final class InitiatorHandshake {
  /// [ephemeralSecretKey] 仅用于固定向量，实际连接每次生成全新的临时密钥。
  InitiatorHandshake({
    required Uint8List staticSecretKey,
    required Uint8List remoteStatic,
    required List<int> prologue,
    Uint8List? psk,
    Uint8List? ephemeralSecretKey,
  }) : _static = staticSecretKey,
       _remoteStatic = remoteStatic,
       _psk = psk,
       _ephemeral = ephemeralSecretKey ?? generateSecretKey(),
       _symmetric = _SymmetricState(
         psk == null ? 'Noise_IK_25519_ChaChaPoly_SHA256' : 'Noise_IKpsk1_25519_ChaChaPoly_SHA256',
       ) {
    _symmetric
      ..mixHash(prologue)
      ..mixHash(remoteStatic);
  }

  final Uint8List _static;
  final Uint8List _remoteStatic;
  final Uint8List? _psk;
  final Uint8List _ephemeral;
  final _SymmetricState _symmetric;
  _Step _step = _Step.write;

  Uint8List get handshakeHash => Uint8List.fromList(_symmetric._hash);

  /// -> e, es, s, ss [, psk]
  Uint8List writeMessage(List<int> payload) => _run(_Step.write, _Step.read, () {
    final e = publicKeyOf(_ephemeral);
    _mixEphemeral(e);
    _symmetric.mixKey(_dh(_ephemeral, _remoteStatic));
    final encryptedStatic = _symmetric.encryptAndHash(publicKeyOf(_static));
    _symmetric.mixKey(_dh(_static, _remoteStatic));
    if (_psk case final psk?) _symmetric.mixKeyAndHash(psk);
    return Uint8List.fromList([...e, ...encryptedStatic, ..._symmetric.encryptAndHash(payload)]);
  });

  /// <- e, ee, se
  Uint8List readMessage(Uint8List message) => _run(_Step.read, _Step.split, () {
    if (message.length < keyBytes + tagBytes || message.length > _maxMessageBytes) {
      throw const NoiseProtocolException('invalid handshake length');
    }
    final e = Uint8List.sublistView(message, 0, keyBytes);
    _mixEphemeral(e);
    _symmetric
      ..mixKey(_dh(_ephemeral, e))
      ..mixKey(_dh(_static, e));
    return _symmetric.decryptAndHash(Uint8List.sublistView(message, keyBytes));
  });

  ({CipherState send, CipherState receive}) split() => _run(_Step.split, _Step.closed, () {
    final (send, receive) = _symmetric.split();
    _symmetric.clear();
    return (send: send, receive: receive);
  });

  void _mixEphemeral(Uint8List key) {
    _symmetric.mixHash(key);
    if (_psk != null) _symmetric.mixKey(key); // §9.2 中的两次 e 都要执行。
  }

  /// 任何一步失败都作废整个握手。
  T _run<T>(_Step expected, _Step next, T Function() action) {
    if (_step != expected) throw const NoiseProtocolException('unexpected handshake step');
    _step = _Step.closed;
    try {
      final result = action();
      _step = next;
      return result;
    } finally {
      if (_step == _Step.closed) _symmetric.clear();
    }
  }
}
