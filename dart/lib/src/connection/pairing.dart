import 'dart:convert';
import 'dart:typed_data';

import 'noise.dart';

const _linkPrefix = 'tenon://pair?';

final class PairingLink {
  const PairingLink({required this.deviceId, required this.publicKey, required this.secret, required this.addresses});

  /// 链接不合规范时抛出 [FormatException]。异常不带链接内容，避免密钥进入日志。
  factory PairingLink.parse(String link) {
    if (!link.startsWith(_linkPrefix) || link.contains(RegExp(r'[#\s]'))) {
      throw const FormatException('invalid pairing link');
    }
    final Map<String, List<String>> query;
    try {
      query = Uri.parse(link).queryParametersAll;
    } on Object {
      throw const FormatException('invalid pairing link');
    }
    final addresses = query['addr'] ?? const [];
    // 除 addr 外每个参数恰好出现一次。
    String single(String key) => switch (query[key]) {
      [final value] => value,
      _ => throw const FormatException('invalid pairing parameters'),
    };
    if (query.length != 5 || addresses.isEmpty || single('v') != '1') {
      throw const FormatException('invalid pairing parameters');
    }
    addresses.forEach(checkAddress);
    final deviceId = single('id');
    if (deviceId.trim().isEmpty || deviceId.contains(RegExp('[\u0000-\u001f\u007f\ufffd]'))) {
      throw const FormatException('invalid device text');
    }
    return PairingLink(
      deviceId: deviceId,
      publicKey: _decodeBase64Url(single('pk'), 32),
      secret: _decodeBase64Url(single('secret'), 16),
      addresses: addresses,
    );
  }

  final String deviceId;
  final Uint8List publicKey;
  final Uint8List secret;
  final List<String> addresses;
}

Uint8List _decodeBase64Url(String value, int size) {
  if (value.length != (size * 4 / 3).ceil() || !RegExp(r'^[A-Za-z0-9_-]+$').hasMatch(value)) {
    throw const FormatException('invalid base64url');
  }
  final bytes = base64Url.decode(base64Url.normalize(value));
  if (base64Url.encode(bytes).replaceAll('=', '') != value) throw const FormatException('non-canonical base64url');
  return bytes;
}

/// 地址只能是 `host:port`，拒绝带路径、凭据或缩写 IPv4 的写法。
void checkAddress(String address) {
  final match = RegExp(
    r'^(?:\[([0-9a-f:.]+)\]|([a-z0-9.-]+)):([1-9]\d{0,4})$',
    caseSensitive: false,
  ).firstMatch(address);
  if (match == null || int.parse(match[3]!) > 65535) throw const FormatException('invalid host:port');
  if (match[1] case final ipv6?) {
    Uri.parseIPv6Address(ipv6);
    return;
  }
  final host = match[2]!;
  final labels = host.split('.');
  final label = RegExp(r'^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$', caseSensitive: false);
  if (host.length > 253 || !labels.every(label.hasMatch)) throw const FormatException('invalid hostname');
  // 末段是数字的主机名只能是完整的 IPv4。
  if (RegExp(r'^(?:\d+|0x[0-9a-f]*)$', caseSensitive: false).hasMatch(labels.last)) Uri.parseIPv4Address(host);
}

Uint8List derivePairingPsk(Uint8List secret) => hkdf(const [], secret, 1, utf8.encode('tenon/pair/v1')).single;
