import type { DelegationReceipt, ItemDelta, SessionItem } from "./generated/protocol.js";

// 调用前按 (sessionId, seq) 去重。末段可直接收尾，避免把整份长输出再塞回单帧。
export function applyItemDelta(item: SessionItem, event: ItemDelta): SessionItem {
  if (item.id !== event.itemId) throw new TypeError("Invalid delta target");
  const { field, delta, endStatus, exitCode, endedAt } = event;
  // 完整回执过大时，委派状态已知，只有这一版回执的原文仍在传输。
  if (item.type === "delegation" && field === "result" && item.receipt?.partial) {
    if (item.delegation.parentSessionId !== event.sessionId) throw new TypeError("Receipt outside parent session");
    return { ...item, receipt: appendReceiptText(item.receipt, event) };
  }
  if (item.status !== "running") throw new TypeError("Invalid delta target");
  const end = { status: endStatus ?? item.status, ...(endedAt === undefined ? {} : { endedAt }) };
  if (field === "text" && (item.type === "agentMessage" || item.type === "reasoning" || item.type === "plan")) {
    return { ...item, ...end, text: (item.text ?? "") + delta };
  }
  if (field === "output" && item.type === "tool" && item.kind === "execute") {
    return { ...item, ...end, output: (item.output ?? "") + delta, ...(exitCode === undefined ? {} : { exitCode }) };
  }
  if (item.type === "subagent" && (field === "task" || field === "result")) {
    return { ...item, ...end, [field]: (item[field] ?? "") + delta };
  }
  throw new TypeError("Delta field does not match item");
}

export function appendReceiptText(current: DelegationReceipt, { delta, endStatus }: ItemDelta): DelegationReceipt {
  const receipt = { ...current, text: current.text + delta };
  if (endStatus && endStatus !== receipt.status) throw new TypeError("Receipt status mismatch");
  if (endStatus) delete receipt.partial;
  return receipt;
}
