import 'dart:convert';
import 'dart:typed_data';

import '../generated/protocol.dart';
import '../json.dart';
import '../version.dart';
import 'noise.dart';
import 'pairing.dart';
import 'records.dart';

const _version = 1;
const _ik = 0;
const _ikPsk1 = 1;

/// 对方在加密的握手回复里给出的拒绝原因。
final class ConnectionRejected implements Exception {
  const ConnectionRejected(this.reason);

  final ConnectionRejectReason reason;

  @override
  String toString() => 'ConnectionRejected: ${reason.value}';
}

/// 连接格式 v1 的客户端握手。先发送 [firstMessage]，再把收到的第一条消息交给 [finish]。
final class ClientHandshake {
  ClientHandshake._(this._handshake, this._deviceId, this.firstMessage);

  /// 用邀请链接配对。
  factory ClientHandshake.pair(
    PairingLink link, {
    required ClientHello hello,
    required Uint8List secretKey,
    Uint8List? ephemeralSecretKey,
  }) => ClientHandshake._start(
    _ikPsk1,
    link.deviceId,
    link.publicKey,
    hello,
    secretKey,
    derivePairingPsk(link.secret),
    ephemeralSecretKey,
  );

  /// 用配对时保存的公钥重新连接。
  factory ClientHandshake.reconnect({
    required String deviceId,
    required Uint8List publicKey,
    required ClientHello hello,
    required Uint8List secretKey,
    Uint8List? ephemeralSecretKey,
  }) => ClientHandshake._start(_ik, deviceId, publicKey, hello, secretKey, null, ephemeralSecretKey);

  factory ClientHandshake._start(
    int mode,
    String deviceId,
    Uint8List publicKey,
    ClientHello hello,
    Uint8List secretKey,
    Uint8List? psk,
    Uint8List? ephemeralSecretKey,
  ) {
    checkRange(hello.versions);
    final prefix = [_version, mode];
    final handshake = InitiatorHandshake(
      staticSecretKey: secretKey,
      remoteStatic: publicKey,
      prologue: [...utf8.encode('tenon/connection'), ...prefix, if (mode == _ikPsk1) ...utf8.encode(deviceId)],
      psk: psk,
      ephemeralSecretKey: ephemeralSecretKey,
    );
    final first = handshake.writeMessage(utf8.encode(jsonEncode(hello.toJson())));
    return ClientHandshake._(handshake, deviceId, Uint8List.fromList([...prefix, ...first]));
  }

  final InitiatorHandshake _handshake;
  final String _deviceId;
  final Uint8List firstMessage;

  /// 被拒绝时抛出 [ConnectionRejected]，对方身份不符时抛出 [NoiseProtocolException]。
  (HostHello, SecureSession) finish(Uint8List reply) {
    final payload = _readPayload(_handshake.readMessage(reply));
    switch (payload) {
      case ConnectionReject(:final reason):
        throw ConnectionRejected(reason);
      case HostHello(:final deviceId):
        if (deviceId != _deviceId) throw const NoiseProtocolException('host identity mismatch');
        final keys = _handshake.split();
        return (payload, SecureSession._(keys.send, keys.receive));
      case ClientHello():
        throw const NoiseProtocolException('expected HostHello');
    }
  }

  static ConnectionPayload _readPayload(Uint8List bytes) {
    try {
      return ConnectionPayload.fromJson(jsonDecode(utf8.decode(bytes)));
    } on UnknownVariant {
      throw const NoiseProtocolException('unknown connection payload');
    }
  }
}

/// 握手后的加密帧。[open] 失败后必须关闭底层连接。
final class SecureSession {
  SecureSession._(this._send, this._receive);

  final CipherState _send;
  final CipherState _receive;

  Uint8List seal(Uint8List frame) => encodeRecord(frame, _send);

  Uint8List open(Uint8List record) => decodeRecord(record, _receive);

  void close() {
    _send.clear();
    _receive.clear();
  }
}
