import 'generated/protocol.dart';
import 'json.dart';

/// 返回 null 表示这条消息包含陌生的类型，应当跳过。结构损坏时抛出 [FormatException]。
///
/// 只检查结构和类型。取值范围和跨字段约束由 daemon 检查。
Message? decodeMessage(Object? json) => _skipUnknown(() => Message.fromJson(json));

Command? decodeCommand(Object? json) => _skipUnknown(() => Command.fromJson(json));

/// 陌生的事件解码为保留原序号的 [UnknownEvent]。
SessionEvent decodeEvent(Object? json) => SessionEvent.fromJson(json);

T? _skipUnknown<T>(T Function() parse) {
  try {
    return parse();
  } on UnknownVariant {
    return null;
  }
}
