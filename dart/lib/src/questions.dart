import 'generated/protocol.dart';

/// 按题目核对回答。是否仍在等待、由谁回答，由持有会话的 daemon 检查。
bool isValidQuestionAnswer(QuestionItem question, QuestionAnswer answer) {
  final QuestionAnswer(:selected, :text, :mcpContent) = answer;
  final hasText = text.isNotEmpty;
  if ((selected.isEmpty && !hasText) ||
      (hasText && !question.allowFreeText) ||
      (!question.multiSelect && selected.length > 1) ||
      selected.toSet().length != selected.length ||
      !selected.every((id) => question.options.any((option) => option.id == id))) {
    return false;
  }
  final form = question.elicitation;
  if (form is! McpForm || selected.firstOrNull != 'accept') return mcpContent == null;
  if (mcpContent == null || mcpContent.keys.any((key) => !form.fields.containsKey(key))) return false;
  return form.fields.entries.every(
    (field) => mcpContent.containsKey(field.key)
        ? _matchesField(field.value, mcpContent[field.key])
        : field.value.required != true,
  );
}

bool _matchesField(McpFormField field, Object? value) {
  bool inRange(num number, num? min, num? max) => (min == null || number >= min) && (max == null || number <= max);
  bool isOption(Object? id) => field.options?.any((option) => option.id == id) ?? false;
  return switch (field.kind) {
    McpFormFieldKind.string => value is String && inRange(value.runes.length, field.minLength, field.maxLength),
    McpFormFieldKind.integer => _isSafeInteger(value) && inRange(value! as num, field.minimum, field.maximum),
    McpFormFieldKind.number => value is num && value.isFinite && inRange(value, field.minimum, field.maximum),
    McpFormFieldKind.boolean => value is bool,
    McpFormFieldKind.select => isOption(value),
    McpFormFieldKind.multiSelect =>
      value is List<Object?> &&
          inRange(value.length, field.minItems, field.maxItems) &&
          value.toSet().length == value.length &&
          value.every(isOption),
  };
}

/// 与 JS 的 Number.isSafeInteger 一致，`3.0` 也算整数。
bool _isSafeInteger(Object? value) =>
    value is num && value >= -9007199254740991 && value <= 9007199254740991 && value % 1 == 0;
