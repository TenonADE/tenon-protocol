import 'dart:math';

import 'generated/protocol.dart';

const protocolVersions = VersionRange(min: 4, max: 4);

void checkRange(VersionRange range) {
  if (range.min < 1 || range.min > range.max) {
    throw RangeError('Invalid protocol version range');
  }
}

/// 取双方都支持的最高版本，没有交集时返回 null。
int? negotiateVersion(VersionRange local, VersionRange remote) {
  checkRange(local);
  checkRange(remote);
  final highest = min(local.max, remote.max);
  return highest >= max(local.min, remote.min) ? highest : null;
}
