import type {
  AgentApproval, CommandError, Delegate, Delegation, DelegationReceipt, DelegationState, DelegationTree, ItemStatus, RemoteDelegationKey,
  RemoteDelegationSubtree, ResultSummary, Runtime, Session, SessionRef,
} from "./generated/protocol.js";
import { checkBase } from "./peers.js";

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

// 长度按 Unicode 码点计，与 Schema 的 maxLength 一致。
export function clipText(text: string, limit: number): string {
  // 先按码元粗截，不为超长回复展开整个数组。
  const points = [...text.slice(0, limit * 2 + 2)];
  return points.length > limit ? points.slice(0, limit - 1).join("") + "…" : text;
}

// 没有提交结果，或对端版本旧而没带摘要时，截取最后回复。
export function receiptSummary({ summary, text }: Pick<DelegationReceipt, "summary" | "text">): ResultSummary {
  return summary ?? { submitted: false, text: clipText(text, 1200) };
}

// 仅创建受托会话时应用默认值。随后用 sessionConfigError 核对目标 Runtime。
export function resolveDelegate(command: Delegate, parent: Session, target?: Runtime) {
  if (command.sessionId !== parent.id) throw new TypeError("Delegation parent mismatch");
  if (command.targetPeerId && !command.projectId) {
    throw new TypeError("Resolve remote project before launch");
  }
  const useDefault = target && !target.capabilities.permissionModes.includes("auto");
  return {
    ...command,
    projectId: command.projectId ?? parent.projectId,
    unattended: parent.unattended ?? false,
    notification: command.notification ?? "after_turn",
    config: { ...(useDefault ? {} : { permissionMode: "auto" as const }), ...command.config },
  } as const;
}

// 两级开关都只能收起工具，不能授权。回读工具单独计算。
export function delegationToolsEnabled(
  session: Pick<Session, "canDelegate" | "readOnly">, globalEnabled = true, sessionEnabled = true,
): boolean {
  return !session.readOnly && session.canDelegate && globalEnabled && sessionEnabled;
}

// 只选直接上级的审批开关。coordinator 由宿主按当前启用的绑定判断，不能从保留的设置推断。
export function agentApprovalEnabled(session: Pick<Session, "superAgentSettings">, coordinator: boolean, global: AgentApproval) {
  return coordinator ? session.superAgentSettings?.agentApproval ?? global.superAgent : global.sessions;
}

// path 来自 daemon 保存的链接，从根到发起会话（含）。长度就是下一层的深度。
export function delegationPathError(
  path: readonly string[], canDelegate: boolean, childSessionId?: string,
): CommandError | undefined {
  if (!path.length) throw new RangeError("Empty delegation path");
  if (canDelegate !== true) {
    return { type: "CommandError", code: "DelegationNotAllowed", message: "Session cannot delegate" };
  }
  if ((childSessionId !== undefined && path.includes(childSessionId)) || new Set(path).size !== path.length) {
    return { type: "CommandError", code: "DelegationCycle", message: "Cannot delegate to an ancestor or self" };
  }
  if (path.length > 5) {
    return { type: "CommandError", code: "DelegationDepthExceeded", message: "Delegation depth limit is 5" };
  }
}

function node(deviceId: string, sessionId: string) {
  return JSON.stringify([deviceId, sessionId]);
}

// 未分配子会话 ID 时也须检查目标设备。路径中最多允许一次设备切换。
export function remoteDelegationPathError(
  path: readonly SessionRef[], canDelegate: boolean, targetDeviceId: string, childSessionId?: string,
): CommandError | undefined {
  const error = delegationPathError(path.map(ref => node(ref.deviceId, ref.sessionId)), canDelegate,
    childSessionId === undefined ? undefined : node(targetDeviceId, childSessionId));
  if (error) return error;
  const devices = [...path.map(ref => ref.deviceId), targetDeviceId];
  if (devices.filter((id, i) => i && id !== devices[i - 1]).length > 1) {
    return { type: "CommandError", code: "PermissionDenied", message: "Cannot forward a remote delegation" };
  }
}

export function checkDelegation(d: Delegation) {
  const { deviceId, rootDeviceId = deviceId, parentDeviceId = deviceId, childSessionId } = d;
  const root = node(rootDeviceId, d.rootSessionId);
  const parent = node(parentDeviceId, d.parentSessionId);
  const child = childSessionId && node(deviceId, childSessionId);
  if ((d.depth === 1) !== (parent === root) || child === parent || child === root
    || (parentDeviceId !== rootDeviceId && parentDeviceId !== deviceId)) {
    throw new TypeError("Invalid delegation link");
  }
  const ask = d.permissionRequest;
  if (ask && ((!ask.decision && d.state !== "queued" && d.state !== "cancelled") ||
      (ask.decision === "deny" && d.state !== "cancelled") ||
      ((!ask.decision || ask.decision === "deny") && (childSessionId || d.revision)))) {
    throw new TypeError("Delegation started without user authorization");
  }
  if (d.base) checkBase(d.base);
}

export function checkRemoteLink(key: RemoteDelegationKey, d: Delegation) {
  checkDelegation(d);
  if (d.id !== key.delegationId || d.parentSessionId !== key.parentSessionId
    || !d.parentDeviceId || d.parentDeviceId !== d.rootDeviceId || d.deviceId === d.parentDeviceId) {
    throw new TypeError("Invalid remote delegation origin");
  }
}

type WireNode = { deviceId: string; childSessionId?: string };

export function checkDelegationTree(
  tree: DelegationTree | RemoteDelegationSubtree, wire: WireNode[] = tree.delegations,
) {
  const { delegations } = tree;
  const anchor = tree.type === "RemoteDelegationSubtree" ? tree.anchor : undefined;
  const { rootSessionId, rootDeviceId } = tree.type === "DelegationTree" ? tree : tree.anchor;
  const depths = new Map<string, number>();
  const leaves = new Set<string>();
  const keys = new Set<string>();
  if (tree.type === "RemoteDelegationSubtree") {
    checkRemoteLink(tree.key, tree.anchor);
    const { anchor } = tree;
    if (!anchor.childSessionId) throw new TypeError("Missing subtree root");
    const start = node(anchor.deviceId, anchor.childSessionId);
    depths.set(start, anchor.depth);
    if (anchor.canDelegate === false) leaves.add(start);
  } else {
    depths.set(node(tree.rootDeviceId, rootSessionId), 0);
  }
  for (const d of delegations) {
    checkDelegation(d);
    const { parentSessionId, childSessionId, deviceId, parentDeviceId = deviceId } = d;
    const key = JSON.stringify([parentDeviceId, parentSessionId, d.id]);
    if (d.rootSessionId !== rootSessionId || (d.rootDeviceId ?? deviceId) !== rootDeviceId || keys.has(key)
      || (anchor && (deviceId !== anchor.deviceId || parentDeviceId !== anchor.deviceId))) {
      throw new TypeError("Invalid delegation tree");
    }
    keys.add(key);
    if (childSessionId) {
      const child = node(deviceId, childSessionId);
      if (depths.has(child)) throw new TypeError("Duplicate delegated session");
      depths.set(child, d.depth);
      if (d.canDelegate === false) leaves.add(child);
    }
  }
  // 上级可能因陌生状态被跳过，只对线上确实出现过的同设备节点放宽检查。
  const unfiltered = wire.length === delegations.length ? undefined
    : new Set(wire.flatMap(d => d.childSessionId ? [node(d.deviceId, d.childSessionId)] : []));
  for (const d of delegations) {
    const parent = node(d.parentDeviceId ?? d.deviceId, d.parentSessionId);
    // 用户 @ 过的搭档不受上级授权限制，但不能再往下派。
    if (leaves.has(parent) && !(d.partner && d.canDelegate === false)) throw new TypeError("Delegation without permission");
    if (!depths.has(parent) && unfiltered?.has(parent)) continue;
    if (depths.get(parent) !== d.depth - 1) throw new TypeError("Invalid delegation depth");
  }
}
