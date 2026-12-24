import 'dart:math';
import 'dart:typed_data';

import 'noise.dart';
import 'records.dart';

/// 各家 WebRTC 实现都能收下的 DataChannel 消息长度，含一字节标记。
const maxFragmentBytes = 16 * 1024;
const _dataBytes = maxFragmentBytes - 1;
final _maxRecordBytes = recordLength(maxFrameBytes);
const _more = 0;
const _last = 1;

/// 把一条加密通道消息切成 DataChannel 消息，逐片取用，不预先复制整条。
Iterable<Uint8List> splitRecord(Uint8List record) sync* {
  for (var start = 0; start < record.length; start += _dataBytes) {
    final end = min(start + _dataBytes, record.length);
    yield Uint8List(1 + end - start)
      ..[0] = end < record.length ? _more : _last
      ..setRange(1, 1 + end - start, record, start);
  }
}

/// 按到达顺序拼回。抛错后必须关闭 DataChannel，不能再用。
class RecordAssembler {
  final _parts = BytesBuilder(copy: false);

  /// 收齐时返回整条消息，否则返回 null。
  Uint8List? add(Uint8List fragment) {
    final flag = fragment.isEmpty ? null : fragment[0];
    // 除末片外都必须是满的，否则对方可以用大量碎片占用内存。
    if ((flag != _more && flag != _last) ||
        fragment.length < 2 ||
        fragment.length > maxFragmentBytes ||
        (flag == _more && fragment.length != maxFragmentBytes)) {
      throw const NoiseProtocolException('invalid fragment');
    }
    if (_parts.length + fragment.length - 1 > _maxRecordBytes) throw const NoiseProtocolException('record too long');
    _parts.add(Uint8List.sublistView(fragment, 1));
    return flag == _more ? null : _parts.takeBytes();
  }
}
