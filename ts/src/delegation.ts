import type {
  CommandError, Delegate, Delegation, DelegationState, DelegationTree, ItemStatus, Runtime, Session,
} from "./generated/protocol.js";

const interrupted: DelegationState[] = ["failed", "cancelled", "unknown"];
const transitions: Record<DelegationState, DelegationState[]> = {
  queued: ["accepted", ...interrupted],
  accepted: ["running", ...interrupted],
  running: ["awaiting_input", "reported", ...interrupted],
  awaiting_input: ["running", "reported", ...interrupted],
  reported: ["completed", ...interrupted],
  // 结束的是这一轮。仅在同一子会话明确开始新一轮时回到 running。
  completed: ["running"],
  failed: ["running"],
  cancelled: ["running"],
  // 重连必须核对原委派，不能把结果不明的任务重新入队。
  unknown: ["accepted", "running", "awaiting_input", "reported", "completed", "failed", "cancelled"],
};

export function canTransitionDelegation(from: DelegationState, to: DelegationState): boolean {
  return transitions[from].includes(to);
}

export function delegationItemStatus(state: DelegationState): ItemStatus {
  switch (state) {
    case "queued": case "accepted": case "awaiting_input": case "unknown": return "pending";
    case "running": case "reported": return "running";
    default: return state;
  }
}

// 仅创建受托会话时应用默认值。随后用 sessionConfigError 核对目标 Runtime。
export function resolveDelegate(command: Delegate, parent: Session, target?: Runtime) {
  if (command.sessionId !== parent.id) throw new TypeError("Delegation parent mismatch");
  const useDefault = target && !target.capabilities.permissionModes.includes("auto");
  return {
    ...command,
    projectId: command.projectId ?? parent.projectId,
    notification: command.notification ?? "after_turn",
    config: { ...(useDefault ? {} : { permissionMode: "auto" as const }), ...command.config },
  } as const;
}

// path 来自 daemon 保存的链接，从根到发起会话（含）。根发起时长度为 1。
export function delegationPathError(
  path: readonly string[], childSessionId?: string, maxDepth = 2,
): CommandError | undefined {
  if (!path.length || !Number.isInteger(maxDepth) || maxDepth < 1 || maxDepth > 3) {
    throw new RangeError("Invalid delegation path or depth limit");
  }
  if ((childSessionId !== undefined && path.includes(childSessionId)) || new Set(path).size !== path.length) {
    return { type: "CommandError", code: "DelegationCycle", message: "Cannot delegate to an ancestor or self" };
  }
  if (path.length > maxDepth) {
    return { type: "CommandError", code: "DelegationDepthExceeded", message: `Delegation depth limit is ${maxDepth}` };
  }
}

export function checkDelegation({ rootSessionId, parentSessionId, childSessionId, depth }: Delegation) {
  if ((depth === 1) !== (parentSessionId === rootSessionId)
    || childSessionId === parentSessionId || childSessionId === rootSessionId) {
    throw new TypeError("Invalid delegation link");
  }
}

export function checkDelegationTree({ rootSessionId, delegations }: DelegationTree, wire: { childSessionId?: string }[]) {
  const depths = new Map([[rootSessionId, 0]]);
  const keys = new Set<string>();
  for (const delegation of delegations) {
    checkDelegation(delegation);
    const { parentSessionId, childSessionId, depth, id } = delegation;
    const key = JSON.stringify([parentSessionId, id]);
    if (delegation.rootSessionId !== rootSessionId || keys.has(key)) throw new TypeError("Invalid delegation tree");
    keys.add(key);
    if (childSessionId) {
      if (depths.has(childSessionId)) throw new TypeError("Duplicate delegated session");
      depths.set(childSessionId, depth);
    }
  }
  // 上级可能因陌生状态被跳过，只对线上确实出现过的节点放宽检查。
  const unfiltered = wire.length === delegations.length ? undefined : new Set(wire.map(node => node.childSessionId));
  for (const { parentSessionId, depth } of delegations) {
    if (!depths.has(parentSessionId) && unfiltered?.has(parentSessionId)) continue;
    if (depths.get(parentSessionId) !== depth - 1) throw new TypeError("Invalid delegation depth");
  }
}
