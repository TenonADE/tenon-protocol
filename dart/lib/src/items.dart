import 'generated/protocol.dart';

/// 把增量接到条目末尾。调用前按 (sessionId, seq) 去重。
SessionItem applyItemDelta(SessionItem item, ItemDelta event) {
  if (item.id != event.itemId) throw ArgumentError('Invalid delta target');
  final json = item.toJson();
  final field = event.field.value;
  // 完整回执过大时，委派状态已知，只有这一版回执的原文仍在传输。
  if (item is DelegationItem && event.field == ItemDeltaField.result && item.receipt?.partial == true) {
    if (item.delegation.parentSessionId != event.sessionId) throw ArgumentError('Receipt outside parent session');
    final receipt = item.receipt!.toJson();
    if (event.endStatus case final status?) {
      if (status.value != receipt['status']) throw ArgumentError('Receipt status mismatch');
      receipt.remove('partial');
    }
    return SessionItem.fromJson({
      ...json,
      'receipt': {...receipt, 'text': '${receipt['text']}${event.delta}'},
    });
  }
  final accepted = switch (item) {
    AgentMessageItem() || ReasoningItem() || PlanItem() => event.field == ItemDeltaField.text,
    ToolItem(kind: ToolKind.execute) => event.field == ItemDeltaField.output,
    SubagentItem() => event.field == ItemDeltaField.task || event.field == ItemDeltaField.result,
    _ => false,
  };
  if (!accepted || json['status'] != 'running') throw ArgumentError('Delta field does not match item');
  return SessionItem.fromJson({
    ...json,
    field: '${json[field] ?? ''}${event.delta}',
    'status': ?event.endStatus?.value,
    'endedAt': ?event.endedAt,
    if (item is ToolItem) 'exitCode': ?event.exitCode,
  });
}
