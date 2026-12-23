import 'package:tenon_protocol/src/json.dart' show UnknownVariant;
import 'package:tenon_protocol/tenon_protocol.dart';
import 'package:test/test.dart';

import 'fixtures.dart';

typedef Json = Map<String, Object?>;

void main() {
  final messages = (fixture('valid/messages.json')! as List).cast<Json>();
  final commands = (fixture('valid/commands.json')! as List).cast<Json>();
  final events = (fixture('valid/events.json')! as List).cast<Json>();

  group('合法样本往返一致', () {
    for (final (i, json) in messages.indexed) {
      test('消息 ${json['type']} $i', () => expect(decodeMessage(json)!.toJson(), json));
    }
    for (final (i, json) in commands.indexed) {
      test('命令 ${json['type']} $i', () {
        expect(decodeCommand(json)!.toJson(), json);
        final request = {'type': 'Request', 'requestId': 'r', 'command': json};
        expect(decodeMessage(request)!.toJson(), request);
      });
    }
    for (final (i, json) in events.indexed) {
      test('事件 ${json['type']} $i', () => expect(decodeEvent(json).toJson(), json));
    }
    for (final file in logs('events')) {
      test('事件日志 ${file.uri.pathSegments.last}', () {
        for (final json in log(file)) {
          expect(decodeEvent(json).toJson(), json);
        }
      });
    }
    // plugin-rpc 是 daemon 与插件进程之间的 JSON-RPC，不经过客户端。
    for (final file in logs('events/exchanges').where((file) => !file.path.endsWith('/plugin-rpc.ndjson'))) {
      test('交互记录 ${file.uri.pathSegments.last}', () {
        for (final json in log(file)) {
          expect(decodeMessage(json)!.toJson(), json);
        }
      });
    }
  });

  group('向前兼容', () {
    test('忽略未知字段', () {
      final request = decodeMessage({
        'type': 'Request',
        'requestId': 'r',
        'extra': {'type': 'Future'},
        'command': {'type': 'ListProjects', 'sessionId': 'ignored'},
      });
      expect(request!.toJson(), {
        'type': 'Request',
        'requestId': 'r',
        'command': {'type': 'ListProjects'},
      });
    });

    test('跳过包含未知消息、命令或枚举的整条消息', () {
      expect(decodeMessage({'type': 'Ping'}), isNull);
      expect(decodeMessage(fixture('unknown/command.json')), isNull);
      expect(
        decodeMessage({
          'type': 'Error',
          'requestId': 'r',
          'error': {'type': 'UnsupportedCapability', 'runtimeId': 'r1', 'capability': 'future'},
        }),
        isNull,
      );
    });

    test('快照只移除未知实体和条目，保留顺序及水位', () {
      final json = fixture('unknown/snapshot.json')! as Json;
      final result = json['result']! as Json;
      final entities = result['entities']! as List;
      final items = result['items']! as List;
      expect(decodeMessage(json)!.toJson(), {
        ...json,
        'result': {
          ...result,
          'entities': [entities[0], entities[2], entities[4]],
          'items': [items[0], items[2]],
        },
      });
    });

    test('未知项不掩盖同一列表里损坏的已知项', () {
      final json = fixture('unknown/snapshot.json')! as Json;
      final entities = [
        {'type': 'Job'},
        {'type': 'Session', 'id': 's1'},
      ];
      expect(
        () => decodeMessage({
          ...json,
          'result': {...json['result']! as Json, 'entities': entities},
        }),
        throwsFormatException,
      );
    });

    test('项目限制里有未知档位时不丢单项', () {
      expect(
        () => PeerGrant.fromJson({
          'type': 'PeerGrant',
          'peerId': 'p',
          'enabled': true,
          'access': 'full',
          'projectOverrides': [
            {'projectId': 'p', 'access': 'future'},
          ],
          'policyRevision': 1,
        }),
        throwsA(isA<UnknownVariant>()),
      );
    });

    test('未知事件和未知条目保留会话与序号', () {
      final future = fixture('unknown/event.json')! as Json;
      final placeholder = {'type': 'unknown-event', 'originalType': 'ReasoningDelta', 'sessionId': 's1', 'seq': 12};
      expect(decodeMessage(future)!.toJson(), {...future, 'event': placeholder});
      final event = {
        'type': 'ItemAdded',
        'sessionId': 's',
        'seq': 5,
        'item': {'type': 'FutureItem'},
      };
      expect(decodeEvent(event).toJson(), {
        'type': 'unknown-event',
        'originalType': 'ItemAdded',
        'sessionId': 's',
        'seq': 5,
      });
    });

    test('标签缺失、错型或已知内容损坏时报错', () {
      for (final type in [null, 42, '']) {
        expect(() => decodeEvent({'type': type, 'sessionId': 's', 'seq': 1}), throwsFormatException);
      }
      expect(() => decodeEvent({'type': 'ItemDelta', 'sessionId': 's', 'seq': 1}), throwsFormatException);
      expect(() => decodeMessage(null), throwsFormatException);
    });
  });

  test('版本协商取交集的最高版本，拒绝无效区间', () {
    VersionRange range(int min, int max) => VersionRange(min: min, max: max);
    for (final (a, b, expected) in [
      (protocolVersions, protocolVersions, 4),
      (protocolVersions, range(1, 3), null),
      (protocolVersions, range(5, 6), null),
      (range(1, 3), range(2, 4), 3),
      (range(1, 2), range(2, 3), 2),
    ]) {
      expect(negotiateVersion(a, b), expected);
      expect(negotiateVersion(b, a), expected);
    }
    for (final invalid in [range(2, 1), range(0, 2)]) {
      expect(() => negotiateVersion(protocolVersions, invalid), throwsRangeError);
    }
  });

  test('增量接到条目末尾，与完整条目一致', () {
    var item = SessionItem.fromJson({
      'type': 'agentMessage',
      'id': 'i',
      'turnId': 't',
      'status': 'running',
      'text': '你',
    });
    ItemDelta delta(String field, {EndStatus? end}) => ItemDelta(
      sessionId: 's',
      seq: 1,
      itemId: 'i',
      field: ItemDeltaField.fromJson(field),
      delta: '好',
      endStatus: end,
      endedAt: end == null ? null : 9,
    );
    item = applyItemDelta(item, delta('text'));
    item = applyItemDelta(item, delta('text', end: EndStatus.completed));
    expect(item.toJson(), {
      'type': 'agentMessage',
      'id': 'i',
      'turnId': 't',
      'endedAt': 9,
      'status': 'completed',
      'text': '你好好',
    });
    expect(() => applyItemDelta(item, delta('text')), throwsArgumentError);
    expect(() => applyItemDelta(item, delta('output')), throwsArgumentError);
  });

  test('按题目核对回答和表单', () {
    QuestionItem question(Json extra) => QuestionItem.fromJson({
      'type': 'question',
      'id': 'q',
      'turnId': 't',
      'parentItemId': 'p',
      'status': 'pending',
      'prompt': '?',
      'options': [
        {'id': 'accept', 'label': 'A'},
        {'id': 'b', 'label': 'B'},
      ],
      'multiSelect': false,
      'allowFreeText': false,
      'secret': false,
      ...extra,
    });
    QuestionAnswer answer(List<String> selected, [String text = '', Json? content]) =>
        QuestionAnswer(selected: selected, text: text, mcpContent: content);
    final plain = question({});
    expect(isValidQuestionAnswer(plain, answer(['b'])), isTrue);
    for (final bad in [
      answer([]),
      answer(['x']),
      answer(['accept', 'b']),
      answer(['b'], '补充'),
    ]) {
      expect(isValidQuestionAnswer(plain, bad), isFalse);
    }
    expect(isValidQuestionAnswer(question({'allowFreeText': true}), answer([], '补充')), isTrue);

    final form = question({
      'elicitation': {
        'type': 'form',
        'serverName': 'm',
        'fields': {
          'n': {'kind': 'integer', 'label': 'N', 'required': true, 'maximum': 3},
          's': {'kind': 'string', 'label': 'S', 'maxLength': 1},
        },
      },
    });
    expect(isValidQuestionAnswer(form, answer(['accept'], '', {'n': 3, 's': '😀'})), isTrue);
    expect(isValidQuestionAnswer(form, answer(['b'])), isTrue);
    for (final content in [
      null,
      <String, Object?>{},
      {'n': 4},
      {'n': 1.5},
      {'n': 1, 'x': 1},
      {'n': 1, 's': 'ab'},
    ]) {
      expect(isValidQuestionAnswer(form, answer(['accept'], '', content)), isFalse);
    }
  });
}
