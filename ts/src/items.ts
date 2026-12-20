import type { ItemDelta, SessionItem } from "./generated/protocol.js";

// 调用前按 (sessionId, seq) 去重。末段可直接收尾，避免把整份长输出再塞回单帧。
export function applyItemDelta(item: SessionItem, event: ItemDelta): SessionItem {
  if (item.id !== event.itemId || item.status !== "running") throw new TypeError("Invalid delta target");
  const { field, delta, endStatus, exitCode } = event;
  const status = endStatus ?? item.status;
  if (field === "text" && (item.type === "agentMessage" || item.type === "reasoning" || item.type === "plan")) {
    return { ...item, status, text: (item.text ?? "") + delta };
  }
  if (field === "output" && item.type === "tool" && item.kind === "execute") {
    return { ...item, status, output: (item.output ?? "") + delta, ...(exitCode === undefined ? {} : { exitCode }) };
  }
  if (item.type === "subagent" && (field === "task" || field === "result")) {
    return { ...item, status, [field]: (item[field] ?? "") + delta };
  }
  throw new TypeError("Delta field does not match item");
}
