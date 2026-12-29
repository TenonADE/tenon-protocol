import type {
  ApprovalItem, AttentionRef, Command, CommandError, CommandResult, DelegationBase, DelegationNotification, DelegationPermissionMode,
  PeerAccess, PeerFeatures, PermissionMode, ProjectGrant, RemoteReceipt, RemoteRunEvent, ResolveRemoteCallback, ToolItem,
} from "./generated/protocol.js";
import { appendReceiptText } from "./items.js";
import { isValidQuestionAnswer } from "./validation.js";

// 解码单条 Response 时尚不知道请求。调用方按 requestId 找回命令后核对。
export const commandResultTypes = {
  GetDaemonStatus: "DaemonStatus",
  StopDaemon: "Ok",
  GetLogStatus: "LogStatus",
  SetTestLogging: "LogStatus",
  ClearLogs: "LogStatus",
  ReadLogs: "LogData",
  UpdateDevice: "Device",
  GetLanStatus: "LanStatus",
  SetLanEnabled: "LanStatus",
  GetDirectAssist: "DirectAssistStatus",
  SetDirectAssist: "DirectAssistStatus",
  GetRelayStatus: "RelayStatus",
  SetRelay: "RelayStatus",
  OpenDirectChannel: "DirectChannelAnswer",
  GetUpdateStatus: "UpdateStatus",
  StartUpdate: "UpdateStatus",
  CreatePairingOffer: "PairingOfferResult",
  ListTrustedClients: "ListTrustedClientsResult",
  RevokeTrustedClient: "Ok",
  ListProjects: "ListProjectsResult",
  ListDirectory: "ListDirectoryResult",
  AddProject: "Project",
  UpdateProject: "Project",
  RemoveProject: "ProjectRemoved",
  UpdateGroup: "Ok",
  SearchFiles: "FileMatches",
  SearchMessages: "MessageMatches",
  ListRuntimes: "ListRuntimesResult",
  RefreshRuntime: "Runtime",
  SetFavoriteModels: "Runtime",
  RefreshQuota: "Runtime",
  CheckRuntimeUpdate: "RuntimeUpdateInfo",
  UpdateRuntime: "Runtime",
  CreateSession: "Session",
  ForkSession: "Session",
  OpenTopic: "Session",
  ProposeTopics: "Ok",
  SubmitTopic: "Ok",
  AskQuestions: "Ok",
  SetUnattended: "Session",
  ListImportableSessions: "ListImportableSessionsResult",
  ImportSession: "Session",
  ListSessions: "ListSessionsResult",
  UpdateSession: "Session",
  DeleteSession: "SessionDeleted",
  SendTurn: "Turn",
  ReadReference: "HistoryPage",
  ReplyToReference: "Turn",
  SteerTurn: "Ok",
  UploadAttachment: "AttachmentUpload",
  ReadAttachment: "AttachmentData",
  ReadSessionImage: "SessionImageData",
  StopBackgroundTask: "Ok",
  CancelTurn: "Ok",
  CancelSession: "Ok",
  DecideApproval: "Ok",
  DecideAgentApproval: "Ok",
  SubmitResult: "Ok",
  AnswerQuestion: "Ok",
  Handoff: "Session",
  PreviewHandoff: "HandoffPreview",
  ReadDelegation: "DelegationPage",
  ReadHistory: "HistoryPage",
  Subscribe: "Subscribed",
  Unsubscribe: "Ok",
  GetSnapshot: "Snapshot",
  Delegate: "Delegation",
  DecideDelegation: "Delegation",
  CancelDelegation: "Ok",
  GetDelegationTree: "DelegationTree",
  SetDelegationTools: "SessionInjections",
  GetGlobalDelegationTools: "GlobalDelegationTools",
  SetGlobalDelegationTools: "GlobalDelegationTools",
  GetAgentApproval: "AgentApproval",
  SetAgentApproval: "AgentApproval",
  SetSuperAgentSettings: "Session",
  ReadAvatar: "AvatarData",
  ReadProjectAvatar: "AvatarData",
  GetAssistSettings: "AssistSettings",
  SetAssistSettings: "AssistSettings",
  ListPartners: "PartnerList",
  SavePartner: "PartnerList",
  RemovePartner: "PartnerList",
  SuggestInput: "InputSuggestion",
  ListCommands: "CommandList",
  ListUsageRequests: "UsageRequestPage",
  SummarizeUsage: "UsageSummary",
  RefreshContext: "Ok",
  GetContextStatus: "ContextStatus",
  GetContextSettings: "ContextSettings",
  SetContextSettings: "ContextSettings",
  GetInstructionSettings: "InstructionSettings",
  SetInstructionSettings: "InstructionSettings",
  GetProxySettings: "ProxySettings",
  SetProxySettings: "ProxySettings",
  GetSessionInjections: "SessionInjections",
  GetPeerIdentity: "PeerIdentity",
  PairPeer: "PeerTarget",
  RegisterPeerTarget: "PeerTarget",
  ListPeers: "PeerList",
  SetPeerEnabled: "PeerTarget",
  GetPeerGrant: "PeerGrant",
  SetPeerGrant: "PeerGrant",
  ForgetPeer: "Ok",
  ListDelegationTargets: "DelegationTargets",
  ListRemoteProjects: "RemoteProjects",
  ListPeerProjects: "ListProjectsResult",
  ListPeerSessions: "ListSessionsResult",
  ReadPeerSession: "HistoryPage",
  ListPeerGroups: "PeerGroups",
  BindDelegationPeer: "PeerBinding",
  ResolveDelegationTarget: "ResolvedTarget",
  AcceptRemoteDelegation: "RemoteDelegationStatus",
  WatchRemoteDelegation: "Subscribed",
  GetRemoteDelegation: "RemoteDelegationStatus",
  AckRemoteReceipt: "Ok",
  DecideRemoteApproval: "Ok",
  CancelRemoteDelegation: "Ok",
  SendRemoteMessage: "Ok",
  GetRemoteDelegationTree: "RemoteDelegationSubtree",
  GetRemoteExecution: "RemoteExecution",
  SetRemoteExecution: "RemoteExecution",
  RemoteHostReply: "Ok",
  ListRemoteRuntimes: "RemoteRuntimes",
  ListRemoteCommands: "CommandList",
  OpenRemoteRun: "RemoteRun",
  WatchRemoteRun: "Subscribed",
  RemoteRunInput: "Ok",
  ResolveRemoteCallback: "Ok",
  InspectPlugin: "PluginPreview",
  InstallPlugin: "PluginInfo",
  SetPluginEnabled: "PluginInfo",
  RemovePlugin: "Ok",
  ListPlugins: "PluginList",
  GetPluginView: "PluginView",
  GetPluginAsset: "PluginAsset",
  OpenPluginPanel: "PluginPanelOpened",
  PluginPanelMessage: "Ok",
  ClosePluginPanel: "Ok",
  InvokePluginAction: "PluginActionResult",
  SetSessionPlugins: "Session",
  CallPluginTool: "PluginToolResult",
} as const satisfies Record<Command["type"], CommandResult["type"]>;

export function negotiatePeerFeatures(local?: PeerFeatures, remote?: PeerFeatures): Required<PeerFeatures> {
  return {
    peerBinding: local?.peerBinding === true && remote?.peerBinding === true,
    remoteDelegation: local?.remoteDelegation === true && remote?.remoteDelegation === true,
    delegationSync: local?.delegationSync === true && remote?.delegationSync === true,
    remoteAttention: local?.remoteAttention === true && remote?.remoteAttention === true,
    agentApproval: local?.agentApproval === true && remote?.agentApproval === true,
    superAgentSettings: local?.superAgentSettings === true && remote?.superAgentSettings === true,
    sessionCollaboration: local?.sessionCollaboration === true && remote?.sessionCollaboration === true,
    plugins: local?.plugins === true && remote?.plugins === true,
    remoteRun: local?.remoteRun === true && remote?.remoteRun === true,
    attachments: local?.attachments === true && remote?.attachments === true,
    sessionImages: local?.sessionImages === true && remote?.sessionImages === true,
    sessionManagement: local?.sessionManagement === true && remote?.sessionManagement === true,
    lanControl: local?.lanControl === true && remote?.lanControl === true,
    projectDirectories: local?.projectDirectories === true && remote?.projectDirectories === true,
    assistSettings: local?.assistSettings === true && remote?.assistSettings === true,
    inputSuggestions: local?.inputSuggestions === true && remote?.inputSuggestions === true,
    builtinPlugins: local?.builtinPlugins === true && remote?.builtinPlugins === true,
    resultSubmission: local?.resultSubmission === true && remote?.resultSubmission === true,
    inputCommands: local?.inputCommands === true && remote?.inputCommands === true,
    fileSearch: local?.fileSearch === true && remote?.fileSearch === true,
    messageSearch: local?.messageSearch === true && remote?.messageSearch === true,
    projectRemoval: local?.projectRemoval === true && remote?.projectRemoval === true,
    daemonControl: local?.daemonControl === true && remote?.daemonControl === true,
    logManagement: local?.logManagement === true && remote?.logManagement === true,
    logExport: local?.logExport === true && remote?.logExport === true,
    displaySettings: local?.displaySettings === true && remote?.displaySettings === true,
    pluginPanels: local?.pluginPanels === true && remote?.pluginPanels === true,
    usageHistory: local?.usageHistory === true && remote?.usageHistory === true,
    contextRefresh: local?.contextRefresh === true && remote?.contextRefresh === true,
    remoteProjects: local?.remoteProjects === true && remote?.remoteProjects === true,
    questionCards: local?.questionCards === true && remote?.questionCards === true,
    instructionSettings: local?.instructionSettings === true && remote?.instructionSettings === true,
    steerReferences: local?.steerReferences === true && remote?.steerReferences === true,
    topics: local?.topics === true && remote?.topics === true,
    remoteMessages: local?.remoteMessages === true && remote?.remoteMessages === true,
    questionBatches: local?.questionBatches === true && remote?.questionBatches === true,
    sessionImport: local?.sessionImport === true && remote?.sessionImport === true,
    backgroundTasks: local?.backgroundTasks === true && remote?.backgroundTasks === true,
    sessionActivity: local?.sessionActivity === true && remote?.sessionActivity === true,
    snapshotPaging: local?.snapshotPaging === true && remote?.snapshotPaging === true,
    heartbeat: local?.heartbeat === true && remote?.heartbeat === true,
    relayService: local?.relayService === true && remote?.relayService === true,
    relayControl: local?.relayControl === true && remote?.relayControl === true,
    hostRoutes: local?.hostRoutes === true && remote?.hostRoutes === true,
    directAssist: local?.directAssist === true && remote?.directAssist === true,
    directChannel: local?.directChannel === true && remote?.directChannel === true,
    remoteUpdate: local?.remoteUpdate === true && remote?.remoteUpdate === true,
    peerRelay: local?.peerRelay === true && remote?.peerRelay === true,
    sessionOrganization: local?.sessionOrganization === true && remote?.sessionOrganization === true,
    delegationGroups: local?.delegationGroups === true && remote?.delegationGroups === true,
    projectAvatars: local?.projectAvatars === true && remote?.projectAvatars === true,
    partners: local?.partners === true && remote?.partners === true,
    favoriteModels: local?.favoriteModels === true && remote?.favoriteModels === true,
    projectPlugins: local?.projectPlugins === true && remote?.projectPlugins === true,
    proxySettings: local?.proxySettings === true && remote?.proxySettings === true,
    sessionDeletion: local?.sessionDeletion === true && remote?.sessionDeletion === true,
  };
}

export function supportsRemoteDelegation(features?: PeerFeatures): boolean {
  return features?.peerBinding === true && features.remoteDelegation === true
    && features.delegationSync === true && features.remoteAttention === true;
}

function previewText(text: string) {
  return [...text].slice(0, 600).join("");
}

// B 先按本轮密文规则过滤，再从匹配的父工具取展示字段。禁止把 rawInput 整体复制到引用。
export function remoteApprovalFields(
  approval: ApprovalItem,
  source: { secret: true } | { secret: false; tool: ToolItem; inputSummary: string },
): Pick<AttentionRef, "secret" | "agentReviewable" | "approval"> {
  if (source.secret) return { secret: true };
  const { tool, inputSummary } = source;
  if (approval.status !== "pending" || !approval.options.includes("allowOnce") || !inputSummary
    || tool.id !== approval.parentItemId || tool.turnId !== approval.turnId) return {};
  return {
    agentReviewable: true,
    approval: {
      prompt: previewText(approval.prompt), options: approval.options,
      tool: { title: tool.title, kind: tool.kind, inputSummary: previewText(inputSummary) },
    },
  };
}

export function checkProjectGrants(overrides: ProjectGrant[]) {
  if (new Set(overrides.map(grant => grant.projectId)).size !== overrides.length) {
    throw new TypeError("Duplicate project grant");
  }
}

export function effectivePeerAccess(machine: PeerAccess, project?: PeerAccess): PeerAccess {
  if (machine === "read-only" || project === "read-only") return "read-only";
  if (machine === "collaborate" || project === "collaborate") return "collaborate";
  return "full";
}

// 只判断已认证且启用的 daemon 在当前档位可用的命令。资源归属由持久记录决定。
export function canUsePeerCommand(access: PeerAccess, command: Command): boolean {
  switch (command.type) {
    // 工具都回到 A 执行，只对授予完全档的电脑开放。
    case "ListRemoteCommands": case "OpenRemoteRun": case "RemoteHostReply": case "RemoteRunInput": case "WatchRemoteRun": case "ResolveRemoteCallback":
      return access === "full";
    case "ListRemoteRuntimes": case "ListPeerProjects": case "ListPeerSessions": case "ReadPeerSession": case "ListPeerGroups":
    case "GetRemoteDelegation": case "WatchRemoteDelegation": case "GetRemoteDelegationTree":
      return true;
    case "ResolveDelegationTarget":
      return !command.fetch || access !== "read-only";
    case "AcceptRemoteDelegation": {
      const { permissionMode, authorizedMode, unattended } = command.parentContext;
      // 未指定时还需等目标 Runtime 选出候选档位，再复核一次。
      return !remotePermissionError(access, authorizedMode ?? permissionMode, command.config?.permissionMode, unattended);
    }
    case "AckRemoteReceipt": case "CancelRemoteDelegation": case "DecideRemoteApproval": case "SendRemoteMessage":
      return access !== "read-only";
    default:
      return false;
  }
}

// B 从认证来源仍在等待的回调中取出原事件。密文和表单的原生约束仍由驱动检查。
export function canResolveRemoteCallback({ runId, data }: RemoteRunEvent, command: ResolveRemoteCallback): boolean {
  if (data.type !== "Callback" || runId !== command.runId || data.request.id !== command.callbackId) return false;
  const { request } = data;
  const { result } = command;
  switch (request.type) {
    case "approval": return result.type === "approval" && request.options.includes(result.decision);
    case "question": return result.type === "question" && isValidQuestionAnswer(request, result.answer);
    case "toolCall": return result.type === "toolCall";
  }
}

const modes: PermissionMode[] = ["approval-required", "auto-accept-edits", "auto", "full-access"];

export function higherPermission(parent: DelegationPermissionMode, target: DelegationPermissionMode) {
  if (parent === "runtime-default") return target !== "approval-required" && target !== "runtime-default";
  return modes.indexOf(target === "runtime-default" ? "full-access" : target) > modes.indexOf(parent);
}

// 对候选档位和首轮前复核到的原生实际档位分别调用。越权必须拒绝，不能改写配置。
export function remotePermissionError(
  access: PeerAccess, parent: DelegationPermissionMode, target: DelegationPermissionMode | undefined, unattended: boolean,
): CommandError | undefined {
  const denied = (message: string): CommandError => ({ type: "CommandError", code: "PermissionDenied", message });
  if (access === "read-only") return denied("Read-only peers cannot run sessions");
  if (parent === "runtime-default") return denied("Unknown parent permission mode");
  if (access === "collaborate" && unattended) return denied("Unattended delegation exceeds collaborative access");
  if (target === undefined) return;
  const ceiling = Math.min(modes.indexOf(parent), modes.indexOf(access === "full" ? "full-access" : "auto"));
  const actual = target === "runtime-default" ? "full-access" : target;
  if (modes.indexOf(actual) > ceiling) {
    return denied(actual === "full-access" ? "Full access required" : "Delegation exceeds parent permission");
  }
}

export function checkBase(base: DelegationBase, resolved = false) {
  if (base.type === "Commit") {
    if (base.resolvedCommit && base.resolvedCommit !== base.value) throw new TypeError("Commit mismatch");
    return;
  }
  const name = base.value;
  if ((resolved && !base.resolvedCommit) || name === "HEAD" || name === "@" || name.startsWith("-")
    || name.endsWith(".") || name.includes("..") || name.includes("@{") || /[\x00-\x20\x7f~^:?*\\[]/.test(name)
    || name.split("/").some(part => !part || part.startsWith(".") || part.endsWith(".lock"))) {
    throw new TypeError("Invalid branch or missing resolved commit");
  }
}

export function remoteReceiptOrder(lastRevision: number, revision: number): "duplicate" | "next" | "gap" {
  if (revision <= lastRevision) return "duplicate";
  return revision === lastRevision + 1 ? "next" : "gap";
}

export function checkRemoteReceipt(
  { key, revision, turnId, receipt, delta }: RemoteReceipt, notification?: DelegationNotification,
) {
  if (receipt && delta) throw new TypeError("Unexpected receipt and delta");
  if (notification && (notification === "none") !== (!receipt && !delta)) {
    throw new TypeError("Remote receipt notification mismatch");
  }
  if (receipt && (receipt.turnId !== turnId || receipt.revision !== revision || receipt.deliveredToTurnId)) {
    throw new TypeError("Remote receipt mismatch");
  }
  if (delta && (delta.sessionId !== key.parentSessionId || delta.itemId !== key.delegationId || delta.field !== "result")) {
    throw new TypeError("Invalid remote receipt delta");
  }
}

// nextSeq 只存在于接收方的拼接状态。完整后返回可持久化的原始回执。
export function appendRemoteReceipt(
  head: RemoteReceipt & { nextSeq?: number }, frame: RemoteReceipt,
): RemoteReceipt & { nextSeq?: number } {
  checkRemoteReceipt(head);
  checkRemoteReceipt(frame);
  const { nextSeq = 1, ...first } = head;
  if (!first.receipt?.partial || !frame.delta || frame.delta.seq !== nextSeq
    || first.revision !== frame.revision || first.turnId !== frame.turnId || first.changeSeq !== frame.changeSeq
    || first.key.parentSessionId !== frame.key.parentSessionId || first.key.delegationId !== frame.key.delegationId) {
    throw new TypeError("Unexpected remote receipt fragment");
  }
  const receipt = appendReceiptText(first.receipt, frame.delta);
  return receipt.partial ? { ...first, receipt, nextSeq: nextSeq + 1 } : { ...first, receipt };
}
