import 'generated/protocol.dart';

/// 遇到陌生的标签或枚举值。一直传到最近的列表或消息边界，由那里跳过。
final class UnknownVariant implements Exception {
  const UnknownVariant();
}

/// 可以置空的字段。字段为 null 表示不传，`Nullable(null)` 表示清空。
final class Nullable<T> {
  const Nullable(this.value);

  final T? value;
}

typedef Parse<T> = T Function(Object? json);

Never _invalid(String expected, Object? json) => throw FormatException('Expected $expected, got ${json.runtimeType}');

final class JsonObject {
  factory JsonObject(Object? json, [String? tag]) {
    if (json is! Map<String, Object?>) _invalid('object', json);
    if (tag != null && tagOf(json) != tag) throw const UnknownVariant();
    return JsonObject._(json);
  }

  const JsonObject._(this._fields);

  final Map<String, Object?> _fields;

  void only(Set<String> keys) {
    for (final key in _fields.keys) {
      if (!keys.contains(key)) throw FormatException('Unknown field $key');
    }
  }

  T required<T>(String key, Parse<T> parse) {
    if (!_fields.containsKey(key)) throw FormatException('Missing $key');
    return parse(_fields[key]);
  }

  T? optional<T>(String key, Parse<T> parse) => _fields.containsKey(key) ? parse(_fields[key]) : null;
}

/// 缺失、错型或空标签都是格式错误，不算陌生类型。
String tagOf(Object? json) {
  if (json is! Map<String, Object?>) _invalid('object', json);
  final tag = json['type'];
  if (tag is! String || tag.isEmpty) _invalid('type', tag);
  return tag;
}

Object? asJson(Object? json) => json;
String asString(Object? json) => json is String ? json : _invalid('string', json);
int asInt(Object? json) => json is int ? json : _invalid('integer', json);
num asNum(Object? json) => json is num ? json : _invalid('number', json);
bool asBool(Object? json) => json is bool ? json : _invalid('boolean', json);

Parse<Nullable<T>> nullable<T>(Parse<T> parse) =>
    (json) => Nullable(json == null ? null : parse(json));

T enumOf<T>(List<T> values, Object? json, String Function(T) valueOf) {
  final text = asString(json);
  if (text.isEmpty) _invalid('enum value', json);
  for (final value in values) {
    if (valueOf(value) == text) return value;
  }
  throw const UnknownVariant();
}

Parse<int> intInRange(int min, int max) => (json) {
  final n = asNum(json);
  if (n < min || n > max || n % 1 != 0) _invalid('integer in $min..$max', json);
  return n.toInt();
};

Parse<String> checkedString(int max, {int min = 0, RegExp? pattern}) => (json) {
  final text = asString(json);
  final length = text.runes.length;
  if (length < min || length > max || pattern?.hasMatch(text) == false) throw const FormatException('Invalid string');
  return text;
};

Parse<List<T>> strictListOf<T>(Parse<T> parse, {int min = 0, int? max}) => (json) {
  if (json is! List<Object?> || json.length < min || max != null && json.length > max) _invalid('array', json);
  return [for (final item in json) parse(item)];
};

/// 跳过陌生的项，保留其他项和顺序。
Parse<List<T>> listOf<T>(Parse<T> parse) => (json) {
  if (json is! List<Object?>) _invalid('array', json);
  final items = <T>[];
  for (final item in json) {
    try {
      items.add(parse(item));
    } on UnknownVariant {
      continue;
    }
  }
  return items;
};

Parse<Map<String, T>> mapOf<T>(Parse<T> parse) =>
    (json) =>
        json is Map<String, Object?> ? json.map((key, value) => MapEntry(key, parse(value))) : _invalid('object', json);

/// 陌生的事件、条目或枚举都不能让订阅丢失序号。
SessionEvent eventOf(Object? json, SessionEvent Function() parse) {
  try {
    return parse();
  } on UnknownVariant {
    final o = JsonObject(json);
    return UnknownEvent(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      originalType: tagOf(json),
    );
  }
}
