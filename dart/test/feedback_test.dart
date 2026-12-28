import 'package:tenon_protocol/tenon_protocol.dart';
import 'package:test/test.dart';

import 'fixtures.dart';

void main() {
  test('手机构造反馈并序列化为提交样本', () {
    const submission = FeedbackSubmission(
      text: '连接失败',
      contact: 'me@example.com',
      client: FeedbackClient(platform: FeedbackPlatform.ios, version: '0.2.0', os: 'iOS 26'),
      context: FeedbackContext(page: 'home', connection: 'ordinary'),
      files: [
        FeedbackFile(
          id: '9aa0c8b1-60fb-4f53-b99a-f58c2c687e37',
          kind: FeedbackFileKind.log,
          name: 'logs.jsonl.gz',
          size: 1024,
        ),
      ],
    );
    final json = fixture('valid/feedback.json');
    expect(submission.toJson(), json);
    expect(FeedbackSubmission.fromJson(json).toJson(), json);
    expect(feedbackMaxFiles, 8);
    expect(feedbackMaxFileBytes, {
      FeedbackFileKind.image: 10 << 20,
      FeedbackFileKind.video: 50 << 20,
      FeedbackFileKind.log: 2 << 20,
    });
  });
}
