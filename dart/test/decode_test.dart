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
    test('运行链接保留项目和路径，读取文件跳过未知来源', () {
      final link = {'type': 'artifactFile', 'path': 'web/index.html', 'projectId': 'p'};
      expect(PluginLink.fromJson({...link, 'sessionId': 'other'}).toJson(), link);
      final command = {'type': 'ReadArtifactFile', 'sessionId': 's', 'source': 'file', 'path': 'web/index.html'};
      expect(decodeCommand({...command, 'extra': true})!.toJson(), command);
      expect(decodeCommand({...command, 'source': 'future'}), isNull);
    });

    test('产物快照不依赖会话，版本号和分段指纹分别保留', () {
      final json = {
        'type': 'ReadArtifactFile', 'source': 'artifact', 'artifactId': 'a', 'artifactVersion': 2,
        'path': 'index.html', 'offset': 0, 'version': 'fp',
      };
      final read = decodeCommand(json) as ReadArtifactFile;
      expect(read.sessionId, isNull);
      expect(read.source, ReadArtifactFileSource.artifact);
      expect(read.toJson(), json);
      expect(() => decodeCommand({...json, 'artifactVersion': '2'}), throwsFormatException);
    });

    test('产物删除推送省略摘要，未知画布种类保留事件序号', () {
      final deleted = decodeMessage({'type': 'ArtifactUpdated', 'artifactId': 'a'}) as ArtifactUpdated;
      expect(deleted.artifact, isNull);
      final item = {
        'type': 'artifact', 'id': 'i', 'status': 'completed', 'artifactId': 'a', 'version': 1,
        'action': 'created', 'title': '画布', 'kind': 'canvas', 'entry': 'canvas.json', 'fileCount': 2, 'totalBytes': 200,
      };
      final card = SessionItem.fromJson(item) as ArtifactItem;
      expect(card.kind, ArtifactKind.canvas);
      expect(card.action, ArtifactItemAction.created);
      final event = decodeEvent({
        'type': 'ItemAdded', 'sessionId': 's', 'seq': 3, 'item': {...item, 'kind': 'future'},
      });
      expect(event, isA<UnknownEvent>());
      expect(event.seq, 3);
    });

    test('工作台只识别统一能力，跨机访问独立协商', () {
      final old = PeerFeatures.fromJson({'workbench': true, 'artifacts': true, 'resourceAccess': true});
      expect(old.unifiedWorkbench, isNull);
      expect(old.toJson(), {'resourceAccess': true});
      expect(PeerFeatures.fromJson({'unifiedWorkbench': true}).unifiedWorkbench, isTrue);
    });

    test('笔记使用产物版本和文件，旧笔记卡片保留序号', () {
      final json = {'type': 'UpdateArtifact', 'artifactId': 'n', 'projectId': null, 'expectedVersion': 1, 'markdown': '正文'};
      final update = decodeCommand(json) as UpdateArtifact;
      expect(update.projectId!.value, isNull);
      expect(update.expectedVersion, 1);
      final rename = {'type': 'UpdateArtifact', 'artifactId': 'n', 'title': '新标题'};
      expect((decodeCommand(rename) as UpdateArtifact).expectedVersion, isNull);
      expect(decodeCommand(rename)!.toJson(), rename);
      expect(() => decodeCommand({...json, 'expectedVersion': '1'}), throwsFormatException);
      expect(update.toJson(), json);
      expect(() => decodeCommand({'type': 'SaveNote', 'artifactId': 'n'}), throwsFormatException);
      expect(decodeCommand({'type': 'ReadArtifactFile', 'source': 'note', 'path': 'image.png'}), isNull);
      final event = decodeEvent({
        'type': 'ItemAdded', 'sessionId': 's', 'seq': 4, 'item': {'type': 'noteSaved'},
      });
      expect(event, isA<UnknownEvent>());
      expect(event.seq, 4);
    });

    test('工作台区分省略与清空，缺少客户端 ID 拒绝解码', () {
      final json = {'type': 'UpdateTodo', 'todoId': 't', 'dueDate': null, 'quadrant': null, 'artifactId': null};
      final update = decodeCommand(json) as UpdateTodo;
      expect(update.projectId, isNull);
      expect(update.quadrant!.value, isNull);
      expect(update.artifactId!.value, isNull);
      expect(update.toJson(), json);
      expect(() => decodeCommand({'type': 'CreateTodo', 'title': '测试'}), throwsFormatException);
      expect(() => decodeCommand({'type': 'SaveNote', 'markdown': '摘录'}), throwsFormatException);
    });

    test('工作台保留开始做和撤销所需的状态，未知状态保留事件序号', () {
      final ref = {'pluginId': 'workbench', 'kind': 'todo', 'id': 't', 'title': '测试', 'start': true};
      final send = decodeCommand({'type': 'SendTurn', 'sessionId': 's', 'text': '', 'resourceReferences': [ref]}) as SendTurn;
      expect(send.resourceReferences!.single.start, isTrue);
      final item = {
        'type': 'todoCompleted', 'id': 'c', 'status': 'completed',
        'todo': {'todoId': 't', 'title': '测试'}, 'previousStatus': 'inProgress',
      };
      expect((SessionItem.fromJson(item) as TodoCompletedItem).previousStatus, TodoStatus.inProgress);
      final event = decodeEvent({
        'type': 'ItemAdded', 'sessionId': 's', 'seq': 7, 'item': {...item, 'previousStatus': 'future'},
      });
      expect(event, isA<UnknownEvent>());
      expect(event.seq, 7);
    });

    test('反向调用只接受共享命令', () {
      final call = {'type': 'PeerCall', 'callId': 'c'};
      final update = {'type': 'UpdateTodo', 'todoId': 't', 'projectId': 'p', 'artifactId': 'n'};
      expect((decodeMessage({...call, 'command': update}) as PeerCall).command.toJson(), update);
      expect(decodeMessage({...call, 'command': {'type': 'DeleteTodo', 'todoId': 't'}}), isNull);
    });

    test('资源引用支持其他插件，旧消息可省略引用', () {
      final send = {'type': 'SendTurn', 'sessionId': 's', 'text': '@需求'};
      expect((decodeCommand(send) as SendTurn).resourceReferences, isNull);
      final ref = {'pluginId': 'notes', 'kind': 'note', 'id': 'n', 'title': '需求'};
      final message = decodeCommand({...send, 'resourceReferences': [{...ref, 'extra': true}]}) as SendTurn;
      expect(message.resourceReferences!.single.toJson(), ref);
      expect(() => decodeCommand({...send, 'resourceReferences': [{'id': 'n'}]}), throwsFormatException);
    });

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
      expect(decodeMessage({'type': 'FutureMessage'}), isNull);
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

  test('DeleteSession、SessionDeleted 与 SessionsDeleted 编解码', () {
    final cmd = Command.fromJson({'type': 'DeleteSession', 'sessionId': 'domo-1'});
    expect(cmd, isA<DeleteSession>());
    expect(cmd.toJson(), {'type': 'DeleteSession', 'sessionId': 'domo-1'});
    final res = decodeMessage({
      'type': 'Response',
      'requestId': 'r1',
      'result': {
        'type': 'SessionDeleted',
        'sessionIds': ['domo-1', 'topic-1'],
      },
    });
    expect(res, isA<Response>());
    expect((res as Response).result, isA<SessionDeleted>());
    expect((res.result as SessionDeleted).sessionIds, ['domo-1', 'topic-1']);
    final notice = decodeMessage({
      'type': 'SessionsDeleted',
      'sessionIds': ['domo-1', 'topic-1'],
    });
    expect(notice, isA<SessionsDeleted>());
    expect((notice as SessionsDeleted).sessionIds, ['domo-1', 'topic-1']);
    final features = PeerFeatures.fromJson({'sessionDeletion': true});
    expect(features.sessionDeletion, true);
    expect(features.toJson(), {'sessionDeletion': true});
  });
}
