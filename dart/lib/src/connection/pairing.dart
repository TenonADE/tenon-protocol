import 'dart:convert';
import 'dart:typed_data';

import 'noise.dart';

const _linkPrefix = 'tenon://pair?';
const _webPrefix = 'https://app.tenon.fans/pair#';

/// 主机所在的 relay 和它在那里的路由。
final class PairingRelay {
  const PairingRelay({required this.url, required this.routeId});

  final String url;
  final String routeId;
}

final class PairingLink {
  const PairingLink({
    required this.deviceId,
    required this.publicKey,
    required this.secret,
    required this.addresses,
    this.relay,
  });

  /// 链接不合规范时抛出 [FormatException]。异常不带链接内容，避免密钥进入日志。
  factory PairingLink.parse(String link) {
    final web = link.startsWith(_webPrefix);
    if (web) link = _linkPrefix + link.substring(_webPrefix.length);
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
    final hasRelay = query.containsKey('relay');
    if (web && !hasRelay) throw const FormatException('web pairing requires a relay');
    // 除 addr 外每个参数恰好出现一次，relay 和 route 一起出现或一起省略。
    String single(String key) => switch (query[key]) {
      [final value] => value,
      _ => throw const FormatException('invalid pairing parameters'),
    };
    final expected = 4 + (addresses.isEmpty ? 0 : 1) + (hasRelay ? 2 : 0);
    if (query.length != expected || (addresses.isEmpty && !hasRelay) || single('v') != '1') {
      throw const FormatException('invalid pairing parameters');
    }
    addresses.forEach(checkAddress);
    final relay = hasRelay ? PairingRelay(url: single('relay'), routeId: single('route')) : null;
    if (relay != null) _checkRelay(relay);
    final deviceId = single('id');
    if (deviceId.trim().isEmpty || deviceId.contains(RegExp('[\u0000-\u001f\u007f\ufffd]'))) {
      throw const FormatException('invalid device text');
    }
    return PairingLink(
      deviceId: deviceId,
      publicKey: _decodeBase64Url(single('pk'), 32),
      secret: _decodeBase64Url(single('secret'), 16),
      addresses: addresses,
      relay: relay,
    );
  }

  final String deviceId;
  final Uint8List publicKey;
  final Uint8List secret;

  /// 只有带 [relay] 时才可能为空。
  final List<String> addresses;
  final PairingRelay? relay;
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

/// 地址只能是 `wss://<host>[:port]`，本机回环地址也可以用 `ws://`。
void _checkRelay(PairingRelay relay) {
  final match = RegExp(r'^(wss?)://((\[[^\]]*\]|[^:]*)(?::\d+)?)$').firstMatch(relay.url);
  if (match == null || (match[1] == 'ws' && !const ['localhost', '127.0.0.1', '[::1]'].contains(match[3]))) {
    throw const FormatException('invalid relay url');
  }
  checkAddress(match[2] == match[3] ? '${match[2]}:443' : match[2]!);
  // 32 字节哈希的 base32，最后一个字符只有 1 位有效。
  if (!RegExp(r'^rt-[a-z2-7]{51}[aq]$').hasMatch(relay.routeId)) throw const FormatException('invalid route id');
}

Uint8List derivePairingPsk(Uint8List secret) => hkdf(const [], secret, 1, utf8.encode('tenon/pair/v1')).single;
