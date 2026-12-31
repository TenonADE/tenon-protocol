import 'package:tenon_protocol/tenon_protocol.dart';
import 'package:test/test.dart';

import 'fixtures.dart';

void main() {
  test('按原顺序解码画布，不填入默认值，拒绝不合规清单', () {
    final sample = fixture('valid/canvas.json');
    expect(CanvasLayout.fromJson(sample).toJson(), sample);
    for (final input in fixture('invalid/canvas.json') as List) {
      expect(() => CanvasLayout.fromJson(input), throwsFormatException, reason: '$input');
    }
  });

  test('画布最多 40 页，标题按 Unicode 码点计数', () {
    final title = '🙂' * 80;
    final pages = [for (var i = 0; i < 40; i++) {'title': title, 'path': '$i.html'}];
    final json = {'version': 1, 'pages': pages};
    expect(CanvasLayout.fromJson(json).toJson(), json);
    pages.add({'title': title, 'path': '40.html'});
    expect(() => CanvasLayout.fromJson(json), throwsFormatException);
    expect(() => CanvasPage.fromJson({'title': '$title!', 'path': 'a.html'}), throwsFormatException);
  });
}
