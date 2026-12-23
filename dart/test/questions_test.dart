import 'package:tenon_protocol/tenon_protocol.dart';
import 'package:test/test.dart';

typedef Json = Map<String, Object?>;

void main() {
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

  test('整数字段与 JS 的安全整数范围一致', () {
    final form = QuestionItem.fromJson({
      'type': 'question',
      'id': 'q',
      'turnId': 't',
      'parentItemId': 'p',
      'status': 'pending',
      'prompt': '?',
      'options': [
        {'id': 'accept', 'label': 'A'},
      ],
      'multiSelect': false,
      'allowFreeText': false,
      'secret': false,
      'elicitation': {
        'type': 'form',
        'serverName': 'm',
        'fields': {
          'n': {'kind': 'integer', 'label': 'N', 'required': true},
        },
      },
    });
    for (final (value, valid) in [
      (3.0, true),
      (3.5, false),
      ('3', false),
      (double.nan, false),
      (double.infinity, false),
      (9007199254740991, true),
      (9007199254740992, false),
      (-9007199254740991, true),
      (-9007199254740992, false),
    ]) {
      final answer = QuestionAnswer(selected: ['accept'], text: '', mcpContent: {'n': value});
      expect(isValidQuestionAnswer(form, answer), valid, reason: '$value');
    }
  });
}
