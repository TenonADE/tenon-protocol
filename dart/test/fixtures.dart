import 'dart:convert';
import 'dart:io';

const _root = '../fixtures';

/// 读取 fixtures 下的 JSON 样本。
Object? fixture(String name) => jsonDecode(File('$_root/$name').readAsStringSync());

/// 读取一个 NDJSON 文件的全部行。
List<Object?> log(File file) => [
  for (final line in file.readAsLinesSync())
    if (line.isNotEmpty) jsonDecode(line),
];

List<File> logs(String directory) => [
  for (final entry in Directory('$_root/$directory').listSync())
    if (entry is File && entry.path.endsWith('.ndjson')) entry,
];
