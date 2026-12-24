import 'dart:typed_data';

import 'package:tenon_protocol/connection.dart';
import 'package:cryptography/dart.dart';
import 'package:test/test.dart';

import 'fixtures.dart';

typedef Json = Map<String, Object?>;

String toHex(List<int> bytes) => [for (final byte in bytes) byte.toRadixString(16).padLeft(2, '0')].join();

void main() {
  final vector = fixture('connection/fragments.json')! as Json;

  test('分片与样本一致，拼回原样，同一个拼装器可连续使用', () {
    expect(maxFragmentBytes, vector['maxFragmentBytes']);
    final small = vector['small']! as Json;
    expect(small['recordHex'], '0102ff');
    expect(splitRecord(Uint8List.fromList([1, 2, 255])).map(toHex), small['fragmentHex']);
    final assembler = RecordAssembler();
    for (final json in (vector['records']! as List).cast<Json>()) {
      final record = Uint8List.fromList(List.generate(json['length']! as int, (i) => i & 255));
      final parts = splitRecord(record).toList();
      expect(parts.length, json['count']);
      expect(parts.map((part) => part[0]).join(), json['flags']);
      if (json['fragmentLengths'] case final List lengths) expect(parts.map((part) => part.length), lengths);
      final digest = const DartSha256().hashSync([for (final part in parts) ...part]);
      expect(toHex(digest.bytes), json['wireSha256']);
      final results = parts.map(assembler.add).toList();
      expect(results.take(results.length - 1), everyElement(isNull));
      expect(toHex(results.last!), toHex(record));
    }
  });

  for (final json in (vector['invalid']! as List).cast<Json>()) {
    test('拒绝${json['name']}', () {
      final parts = [
        for (final part in (json['fragments']! as List).cast<Json>())
          for (var i = 0; i < (part['repeat'] as int? ?? 1); i++)
            Uint8List(part['length']! as int)..setAll(0, [if (part['flag'] case final int flag) flag]),
      ];
      final assembler = RecordAssembler();
      for (final part in parts.take(parts.length - 1)) {
        expect(assembler.add(part), isNull);
      }
      expect(() => assembler.add(parts.last), throwsA(isA<NoiseProtocolException>()));
    });
  }
}
