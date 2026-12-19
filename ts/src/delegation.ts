import type { DelegationState } from "./generated/protocol.js";

const interrupted: DelegationState[] = ["failed", "cancelled", "unknown"];
const transitions: Record<DelegationState, DelegationState[]> = {
  queued: ["accepted", ...interrupted],
  accepted: ["running", ...interrupted],
  running: ["awaiting_input", "reported", ...interrupted],
  awaiting_input: ["running", "reported", ...interrupted],
  reported: ["completed", ...interrupted],
  completed: [],
  failed: [],
  cancelled: [],
  // 仅在核对回执后恢复真实状态，断线本身不触发重试。
  unknown: ["queued", "accepted", "running", "awaiting_input", "reported", "completed", "failed", "cancelled"],
};

export function canTransitionDelegation(from: DelegationState, to: DelegationState): boolean {
  return transitions[from].includes(to);
}
