import type {
  ApprovalItem, AttentionRef, Command, CommandError, CommandResult, DelegationBase, DelegationNotification, DelegationPermissionMode,
  PeerFeatures, PermissionMode, ProjectGrant, RemoteReceipt, RemoteRunEvent, ResolveRemoteCallback, ResourceCommand, ResourceKind, ToolItem,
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
  ExportRelayKey: "RelayKeyBackup",
  OpenDirectChannel: "DirectChannelAnswer",
  GetUpdateStatus: "UpdateStatus",
  StartUpdate: "UpdateStatus",
  CreatePairingOffer: "PairingOfferResult",
  ListTrustedClients: "ListTrustedClientsResult",
  RevokeTrustedClient: "Ok",
  ListProjects: "ListProjectsResult",
  ListDirectory: "ListDirectoryResult",
  CreateDirectory: "ListDirectoryResult",
  PreviewProject: "ProjectPreview",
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
  ListWorktreeBranches: "ListWorktreeBranchesResult",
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
  SendSessionMessage: "Ok",
  SteerTurn: "Ok",
  UploadAttachment: "AttachmentUpload",
  ReadAttachment: "AttachmentData",
  ReadSessionImage: "SessionImageData",
  ReadArtifactFile: "ArtifactFileData",
  ListArtifacts: "ArtifactList",
  GetArtifact: "ArtifactDetailResult",
  DeleteArtifact: "Ok",
  GrantResource: "ResourceGranted",
  UseResource: "ResourceResult",
  ResourceReply: "Ok",
  ListTodos: "TodoList",
  GetTodo: "TodoResult",
  ImportTodo: "TodoResult",
  CreateTodo: "TodoResult",
  UpdateTodo: "TodoResult",
  DeleteTodo: "Ok",
  ListNotes: "NoteList",
  GetNote: "NoteDetailResult",
  FetchNote: "NotePreview",
  SaveNote: "NoteResult",
  UpdateNote: "NoteResult",
  DeleteNote: "Ok",
  StopBackgroundTask: "Ok",
  CancelTurn: "Ok",
  CancelSession: "Ok",
  DecideApproval: "Ok",
  DecideAgentApproval: "Ok",
  SubmitResult: "Ok",
  AnswerQuestion: "Ok",
  SkipQuestion: "Ok",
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
    artifactFiles: local?.artifactFiles === true && remote?.artifactFiles === true,
    artifacts: local?.artifacts === true && remote?.artifacts === true,
    workbench: local?.workbench === true && remote?.workbench === true,
    resourceAccess: local?.resourceAccess === true && remote?.resourceAccess === true,
    sessionManagement: local?.sessionManagement === true && remote?.sessionManagement === true,
    lanControl: local?.lanControl === true && remote?.lanControl === true,
    projectSetup: local?.projectSetup === true && remote?.projectSetup === true,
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
    questionSkipping: local?.questionSkipping === true && remote?.questionSkipping === true,
    sessionImport: local?.sessionImport === true && remote?.sessionImport === true,
    backgroundTasks: local?.backgroundTasks === true && remote?.backgroundTasks === true,
    sessionActivity: local?.sessionActivity === true && remote?.sessionActivity === true,
    sessionOverview: local?.sessionOverview === true && remote?.sessionOverview === true,
    snapshotPaging: local?.snapshotPaging === true && remote?.snapshotPaging === true,
    heartbeat: local?.heartbeat === true && remote?.heartbeat === true,
    relayService: local?.relayService === true && remote?.relayService === true,
    relayEnrollment: local?.relayControl === true && remote?.relayControl === true &&
      local?.relayEnrollment === true && remote?.relayEnrollment === true,
    relayControl: local?.relayControl === true && remote?.relayControl === true,
    hostRoutes: local?.hostRoutes === true && remote?.hostRoutes === true,
    directAssist: local?.directAssist === true && remote?.directAssist === true,
    directChannel: local?.directChannel === true && remote?.directChannel === true,
    remoteUpdate: local?.remoteUpdate === true && remote?.remoteUpdate === true,
    peerRelay: local?.peerRelay === true && remote?.peerRelay === true,
    sessionOrganization: local?.sessionOrganization === true && remote?.sessionOrganization === true,
    readSync: local?.readSync === true && remote?.readSync === true,
    delegationGroups: local?.delegationGroups === true && remote?.delegationGroups === true,
    projectAvatars: local?.projectAvatars === true && remote?.projectAvatars === true,
    partners: local?.partners === true && remote?.partners === true,
    favoriteModels: local?.favoriteModels === true && remote?.favoriteModels === true,
    projectPlugins: local?.projectPlugins === true && remote?.projectPlugins === true,
    proxySettings: local?.proxySettings === true && remote?.proxySettings === true,
    sessionWorktree: local?.sessionWorktree === true && remote?.sessionWorktree === true,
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

// 从已解码的命令取验签目标。只允许访问这一条，不跟随项目、关联笔记或草稿。
export function resourceCommandTarget(command: Command | ResourceCommand): { kind: ResourceKind; id: string } | undefined {
  switch (command.type) {
    case "UpdateTodo":
      if (command.projectId !== undefined || command.noteId !== undefined) return;
      return { kind: "todo", id: command.todoId };
    case "GetTodo": case "StartTodo":
      return { kind: "todo", id: command.todoId };
    case "GetNote": case "UseNote":
      return { kind: "note", id: command.noteId };
    case "GetArtifact": case "UploadArtifactFile": case "PublishArtifactVersion":
      return { kind: "artifact", id: command.artifactId };
    case "ReadArtifactFile":
      if (command.sessionId !== undefined || command.projectId !== undefined || command.draftId !== undefined) return;
      if (command.source === "note" && command.noteId && command.artifactId === undefined && command.artifactVersion === undefined) {
        return { kind: "note", id: command.noteId };
      }
      if (command.source === "artifact" && command.artifactId && command.artifactVersion && command.noteId === undefined) {
        return { kind: "artifact", id: command.artifactId };
      }
  }
}

// 只判断已认证且启用的 daemon 可用的命令。资源归属由持久记录决定。
export function canUsePeerCommand(command: Command): boolean {
  switch (command.type) {
    case "UseResource": return resourceCommandTarget(command.command) !== undefined;
    case "ResourceReply":
    case "ListRemoteCommands": case "OpenRemoteRun": case "RemoteHostReply": case "RemoteRunInput": case "WatchRemoteRun": case "ResolveRemoteCallback":
    case "ListRemoteRuntimes": case "ListPeerProjects": case "ListPeerSessions": case "ReadPeerSession": case "ListPeerGroups":
    case "GetRemoteDelegation": case "WatchRemoteDelegation": case "GetRemoteDelegationTree": case "ResolveDelegationTarget":
    case "AckRemoteReceipt": case "CancelRemoteDelegation": case "DecideRemoteApproval": case "SendRemoteMessage":
      return true;
    case "AcceptRemoteDelegation": {
      const { permissionMode, authorizedMode } = command.parentContext;
      // 未指定时还需等目标 Runtime 选出候选档位，再复核一次。
      return !remotePermissionError(authorizedMode ?? permissionMode, command.config?.permissionMode);
    }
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
    case "question": return result.type === "questionSkipped"
      ? request.canSkip === true && !request.secret && !request.elicitation
      : result.type === "question" && isValidQuestionAnswer(request, result.answer);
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
  parent: DelegationPermissionMode, target: DelegationPermissionMode | undefined,
): CommandError | undefined {
  const denied = (message: string): CommandError => ({ type: "CommandError", code: "PermissionDenied", message });
  if (parent === "runtime-default") return denied("Unknown parent permission mode");
  if (target !== undefined && higherPermission(parent, target)) return denied("Delegation exceeds parent permission");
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
