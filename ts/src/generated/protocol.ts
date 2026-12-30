// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type Message =
  | Hello
  | Welcome
  | Reject
  | Request
  | Response
  | Error
  | Cancel
  | DeviceUpdated
  | PartnersUpdated
  | ArtifactUpdated
  | TodoUpdated
  | NoteUpdated
  | HostRoutes
  | RuntimeUpdated
  | ListChanged
  | SessionsDeleted
  | ActivityUpdated
  | StreamData
  | StreamEnd
  | Credit
  | Ping
  | Pong
  | RemoteHostCall
  | ResourceCall
  | PeerUpdated
  | PeerStreamData
  | PluginUpdated
  | PluginViewChanged
  | PluginPanelData;
export type RelayTier = "ordinary" | "full";
export type DisplayIcon = EmojiIcon | BuiltinIcon;
export type Command =
  | GetDaemonStatus
  | StopDaemon
  | GetLogStatus
  | SetTestLogging
  | ClearLogs
  | ReadLogs
  | UpdateDevice
  | GetLanStatus
  | SetLanEnabled
  | GetDirectAssist
  | SetDirectAssist
  | GetRelayStatus
  | SetRelay
  | ExportRelayKey
  | OpenDirectChannel
  | GetUpdateStatus
  | StartUpdate
  | CreatePairingOffer
  | ListTrustedClients
  | RevokeTrustedClient
  | ListProjects
  | ListDirectory
  | CreateDirectory
  | PreviewProject
  | AddProject
  | UpdateProject
  | RemoveProject
  | UpdateGroup
  | SearchFiles
  | SearchMessages
  | ListRuntimes
  | RefreshRuntime
  | SetFavoriteModels
  | RefreshQuota
  | CheckRuntimeUpdate
  | UpdateRuntime
  | ListWorktreeBranches
  | CreateSession
  | ForkSession
  | OpenTopic
  | ProposeTopics
  | SubmitTopic
  | AskQuestions
  | SetUnattended
  | ListSessions
  | ListImportableSessions
  | ImportSession
  | UpdateSession
  | DeleteSession
  | SendTurn
  | ReadReference
  | SendSessionMessage
  | SteerTurn
  | UploadAttachment
  | ReadAttachment
  | ReadSessionImage
  | ReadArtifactFile
  | ListArtifacts
  | GetArtifact
  | DeleteArtifact
  | GrantResource
  | UseResource
  | ResourceReply
  | ListTodos
  | GetTodo
  | ImportTodo
  | CreateTodo
  | UpdateTodo
  | DeleteTodo
  | ListNotes
  | GetNote
  | FetchNote
  | SaveNote
  | UpdateNote
  | DeleteNote
  | StopBackgroundTask
  | CancelTurn
  | CancelSession
  | DecideApproval
  | DecideAgentApproval
  | SubmitResult
  | AnswerQuestion
  | SkipQuestion
  | Handoff
  | PreviewHandoff
  | ReadDelegation
  | ReadHistory
  | Subscribe
  | Unsubscribe
  | GetSnapshot
  | Delegate
  | DecideDelegation
  | CancelDelegation
  | GetDelegationTree
  | SetDelegationTools
  | GetGlobalDelegationTools
  | SetGlobalDelegationTools
  | GetAgentApproval
  | SetAgentApproval
  | SetSuperAgentSettings
  | ReadAvatar
  | ReadProjectAvatar
  | GetAssistSettings
  | SetAssistSettings
  | ListUsageRequests
  | SummarizeUsage
  | RefreshContext
  | GetContextStatus
  | GetContextSettings
  | SetContextSettings
  | GetInstructionSettings
  | SetInstructionSettings
  | GetProxySettings
  | SetProxySettings
  | ListPartners
  | SavePartner
  | RemovePartner
  | SuggestInput
  | ListCommands
  | GetSessionInjections
  | GetPeerIdentity
  | PairPeer
  | RegisterPeerTarget
  | ListPeers
  | SetPeerEnabled
  | GetPeerGrant
  | SetPeerGrant
  | ForgetPeer
  | ListDelegationTargets
  | ListRemoteProjects
  | ListPeerProjects
  | ListPeerSessions
  | ReadPeerSession
  | ListPeerGroups
  | BindDelegationPeer
  | ResolveDelegationTarget
  | AcceptRemoteDelegation
  | WatchRemoteDelegation
  | GetRemoteDelegation
  | AckRemoteReceipt
  | DecideRemoteApproval
  | CancelRemoteDelegation
  | SendRemoteMessage
  | GetRemoteDelegationTree
  | GetRemoteExecution
  | SetRemoteExecution
  | RemoteHostReply
  | ListRemoteRuntimes
  | ListRemoteCommands
  | OpenRemoteRun
  | WatchRemoteRun
  | RemoteRunInput
  | ResolveRemoteCallback
  | InspectPlugin
  | InstallPlugin
  | SetPluginEnabled
  | RemovePlugin
  | ListPlugins
  | GetPluginView
  | GetPluginAsset
  | OpenPluginPanel
  | PluginPanelMessage
  | ClosePluginPanel
  | InvokePluginAction
  | SetSessionPlugins
  | CallPluginTool;
export type DisplayNameUpdate = string | null;
export type DisplayIconUpdate = DisplayIcon | null;
export type UpdateComponent = "daemon" | "app";
/**
 * 发布版本，不带 v 前缀和构建摘要，如 0.2.0-alpha.5。
 */
export type ReleaseVersion = string;
export type ProjectAvatarUpdate = TextAvatar | AvatarUpload;
/**
 * 项目图标和文字的背景形状，默认圆形。图片不使用。
 */
export type ProjectAvatarShape = "circle" | "roundedSquare" | "octagon";
/**
 * 首字母和自定义文字共用的渐变。省略时按文件夹名分配。
 */
export type ProjectLetterColor = "blue" | "indigo" | "pink" | "violet" | "teal" | "green" | "olive" | "slate";
/**
 * 手动上传图片的衬底。省略时保留透明。
 */
export type ProjectImageBackground = "light" | "dark";
export type GroupUpdate = Group | null;
export type PeerId = string;
export type PluginId = string;
export type PermissionMode = "approval-required" | "auto-accept-edits" | "auto" | "full-access";
export type AttachmentId = string;
/**
 * @minItems 1
 */
export type SessionReferences = [string, ...string[]];
/**
 * @minItems 1
 */
export type RemoteSessionReferences = [
  {
    peerId: PeerId;
    sessionId: string;
    title?: string;
  },
  ...{
    peerId: PeerId;
    sessionId: string;
    title?: string;
  }[]
];
/**
 * @minItems 1
 * @maxItems 20
 */
export type ResourceReferences = [ResourceReference, ...ResourceReference[]];
export type WorkbenchId = string;
export type ResourceToken = string;
/**
 * 用户在这条消息里 @ 的本机搭档。
 *
 * @minItems 1
 */
export type PartnerMentions = [PartnerRef, ...PartnerRef[]];
/**
 * @minItems 1
 * @maxItems 4
 */
export type BatchQuestions =
  | [BatchQuestion]
  | [BatchQuestion, BatchQuestion]
  | [BatchQuestion, BatchQuestion, BatchQuestion]
  | [BatchQuestion, BatchQuestion, BatchQuestion, BatchQuestion];
export type PinScope = "global" | "device" | "project";
/**
 * 与 questions 逐项对应，至少答一题。
 *
 * @minItems 1
 * @maxItems 4
 */
export type BatchResults =
  | [BatchResult]
  | [BatchResult, BatchResult]
  | [BatchResult, BatchResult, BatchResult]
  | [BatchResult, BatchResult, BatchResult, BatchResult];
export type ReadSessionImage = {
  type: "ReadSessionImage";
  sessionId: string;
  /**
   * 工作目录内的图片路径。带 replyId 时，目录外的绝对路径仅用于匹配已有读图记录。
   */
  path?: string;
  /**
   * 包含图片的 Agent 回复条目 ID。只匹配同一对话中这条回复之前的读图记录，目录外的原图可跨轮复用。
   */
  replyId?: string;
  /**
   * 已成功的读图工具条目。路径由 daemon 查证，不接受客户端指定。
   */
  itemId?: string;
  /**
   * 工具结果中内嵌图片的下标。
   */
  contentIndex?: number;
  /**
   * 未带版本时只返回缩略图。取原图须带缩略图返回的版本。
   */
  version?: string;
  offset?: number;
};
export type ReadArtifactFile = {
  type: "ReadArtifactFile";
  sessionId?: string;
  source: "file" | "artifact" | "note";
  noteId?: WorkbenchId;
  draftId?: WorkbenchId;
  artifactId?: ArtifactId;
  artifactVersion?: number;
  /**
   * Domo 或话题负责的项目。省略时使用会话工作目录。
   */
  projectId?: string;
  /**
   * 相对根目录的文件路径。
   */
  path: string;
  version?: string;
  offset?: number;
};
export type ArtifactId = string;
export type ResourceKind = "todo" | "note" | "artifact";
export type ResourceCommand =
  | GetTodo
  | UpdateTodo
  | StartTodo
  | GetNote
  | UseNote
  | GetArtifact
  | ReadArtifactFile
  | UploadArtifactFile
  | PublishArtifactVersion;
export type TodoQuadrant = "importantUrgent" | "importantNotUrgent" | "notImportantUrgent" | "notImportantNotUrgent";
export type TodoStatus = "pending" | "inProgress" | "completed";
export type ResourceReplyData = ResourceResult | CommandError;
export type ResourceCommandResult =
  TodoResult | NoteDetailResult | ArtifactDetailResult | ArtifactFileData | ArtifactPublished | Ok;
/**
 * @maxItems 128
 */
export type WorkbenchSessions = WorkbenchSession[];
export type NoteKind = "article" | "markdown" | "url";
export type NoteUrl = string;
/**
 * @maxItems 64
 */
export type NoteProjects = WorkbenchProject[];
export type ArtifactKind = "html" | "canvas";
export type NoteFetchMethod = "local" | "firecrawl";
export type ApprovalDecision = "allowOnce" | "allowSession" | "allowAlways" | "deny" | "cancel";
export type ResultOutcome = "done" | "partial" | "blocked";
export type McpFormValue = string | number | boolean | string[];
export type DelegationNotification = "after_turn" | "steer" | "none";
export type DelegationBase = Branch | Commit;
export type CommitId = string;
export type DelegationDecision = "allowOnce" | "allowSession" | "deny";
export type AvatarUpdate = BuiltinIcon | AvatarUpload;
/**
 * 授权只有开关，新版恒为 full。其余两档只会来自旧版 daemon。
 */
export type PeerAccess = "read-only" | "collaborate" | "full";
export type DelegationPermissionMode =
  "approval-required" | "auto-accept-edits" | "auto" | "full-access" | "runtime-default";
export type RemoteHostData = HostChunk | HostReady | HostExit | HostDone | HostError;
export type ExecutionStatus = "running" | "completed" | "failed" | "cancelled";
export type PluginViewId = string;
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | {
      [k: string]: JsonValue;
    };
export type CommandResult =
  | DaemonStatus
  | LogStatus
  | LogData
  | Device
  | LanStatus
  | DirectAssistStatus
  | RelayStatus
  | RelayKeyBackup
  | DirectChannelAnswer
  | UpdateStatus
  | PairingOfferResult
  | ListTrustedClientsResult
  | ListProjectsResult
  | ListDirectoryResult
  | ProjectPreview
  | Project
  | ListRuntimesResult
  | Runtime
  | RuntimeUpdateInfo
  | ListSessionsResult
  | ListWorktreeBranchesResult
  | ListImportableSessionsResult
  | Subscribed
  | Snapshot
  | Delegation
  | DelegationTree
  | DelegationPage
  | HistoryPage
  | HandoffPreview
  | AttachmentUpload
  | AttachmentData
  | SessionImageData
  | ArtifactFileData
  | ArtifactList
  | ArtifactDetailResult
  | TodoList
  | ResourceGranted
  | ResourceResult
  | TodoResult
  | NoteList
  | NoteDetailResult
  | NotePreview
  | NoteResult
  | AvatarData
  | SessionInjections
  | GlobalDelegationTools
  | AgentApproval
  | AssistSettings
  | InputSuggestion
  | CommandList
  | FileMatches
  | MessageMatches
  | ProjectRemoved
  | SessionDeleted
  | UsageRequestPage
  | UsageSummary
  | ContextStatus
  | ContextSettings
  | InstructionSettings
  | ProxySettings
  | PartnerList
  | Ok
  | Session
  | Turn
  | PeerIdentity
  | PeerTarget
  | PeerList
  | PeerGrant
  | DelegationTargets
  | RemoteProjects
  | PeerGroups
  | PeerBinding
  | ResolvedTarget
  | RemoteDelegationStatus
  | RemoteDelegationSubtree
  | RemoteExecution
  | RemoteRuntimes
  | RemoteRun
  | PluginPreview
  | PluginInfo
  | PluginList
  | PluginView
  | PluginAsset
  | PluginPanelOpened
  | PluginActionResult
  | PluginToolResult;
export type RelayTier1 = "ordinary" | "full";
/**
 * 文字或图片头像，与 icon 不会同时存在。
 */
export type ProjectAvatar = TextAvatar | AvatarImage;
export type Runtime = {
  type: "Runtime";
  id: string;
  deviceId: string;
  harness: string;
  accountId: string;
  discoveryStatus?: "discovering" | "ready" | "failed" | "not-installed" | "not-logged-in";
  cliVersion?: string;
  quota?: QuotaSnapshot;
  discoveryError?: string;
  models: RuntimeModel[];
  /**
   * 不选模型时使用的模型，是 models 中某一项的 id。读不到时省略。
   */
  defaultModelId?: string;
  /**
   * 用户设为常用的模型。可能含有已经不在 models 中的 id，没设过时省略。
   *
   * @maxItems 200
   */
  favoriteModelIds?: string[];
  capabilities: RuntimeCapabilities;
};
export type ModelOptionDescriptor = SelectOptionDescriptor | BooleanOptionDescriptor;
export type Avatar = BuiltinIcon | AvatarImage;
export type Entity = Device | Project | Runtime | Session | Run | Turn | Delegation;
export type Delegation = {
  type: "Delegation";
  workspace?: DelegationWorkspace;
  permissionRequest?: DelegationPermissionRequest;
  id: string;
  rootSessionId: string;
  parentSessionId: string;
  childSessionId?: string;
  depth: number;
  canDelegate?: boolean;
  deviceId: string;
  runtimeId: string;
  projectId: string;
  state: DelegationState;
  permissionMode?: DelegationPermissionMode;
  revision: number;
  targetPeerId?: PeerId;
  parentDeviceId?: string;
  rootDeviceId?: string;
  base?: DelegationBase;
  effectiveAccess?: PeerAccess;
  cancelPending?: boolean;
  group?: Group;
  partner?: PartnerRef;
  /**
   * 指定了分组却没有加入的原因。
   */
  ungroupedReason?: string;
};
export type DelegationState =
  "queued" | "accepted" | "running" | "awaiting_input" | "reported" | "completed" | "failed" | "cancelled" | "unknown";
export type SessionItem =
  | UserMessageItem
  | AgentMessageItem
  | ReasoningItem
  | PlanItem
  | ToolItem
  | PluginActivityItem
  | SubagentItem
  | DelegationItem
  | HandoffItem
  | HandoffToItem
  | ContextRefreshItem
  | TopicProposalItem
  | TopicResultItem
  | ArtifactItem
  | TodosCreatedItem
  | TodoCompletedItem
  | NoteSavedItem
  | QuestionBatchItem
  | CompactionItem
  | ErrorItem
  | NoticeItem
  | ApprovalItem
  | QuestionItem;
export type ItemStatus = "pending" | "running" | "completed" | "failed" | "cancelled";
export type ToolKind =
  "read" | "edit" | "delete" | "move" | "search" | "execute" | "think" | "fetch" | "switch_mode" | "other";
export type ToolContent = MarkdownContent | DiffContent | RefContent;
export type SubagentItem = {
  type: "subagent";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  childSessionId: string;
  /**
   * 正在等待原生任务原文，task 暂为兼容旧端的提示。
   */
  taskPending?: boolean;
  /**
   * 原生子 Agent 的名称。
   */
  agentName?: string;
  /**
   * 此子会话的工具调用次数，不含下级。
   */
  toolCount?: number;
  /**
   * 原生 Agent 报告的实际用时。
   */
  durationMs?: number;
  task: string;
  reason?: string;
  result?: string;
};
export type EndStatus = "completed" | "cancelled" | "failed";
export type ApprovalItem = {
  type: "approval";
  detailsOmitted?: boolean;
  id: string;
  turnId: string;
  parentItemId: string;
  startedAt?: number;
  endedAt?: number;
  status: RequestStatus;
  prompt: string;
  /**
   * @minItems 1
   */
  options: [ApprovalDecision, ...ApprovalDecision[]];
  decision?: ApprovalDecision;
  decidedBy?: "user" | "unattended" | "agent";
  decidedByAgent?: {
    sessionId: string;
    reason: string;
  };
  reviewingSession?: string;
  mcpServerName?: string;
  diffs?: DiffContent[];
  grant?: ApprovalGrant;
  answeredOn?: AnswerDevice;
};
export type RequestStatus = "pending" | "answered" | "expired";
export type McpElicitation = McpForm | McpUrl;
export type LocalizedText =
  | string
  | {
      zh: string;
      en: string;
    };
/**
 * 执行前先问用户的话，用于删除等不能撤销的动作。
 */
export type LocalizedText1 =
  | string
  | {
      zh: string;
      en: string;
    };
export type PluginActionField = {
  id: string;
  title: LocalizedText;
  type: "text" | "boolean" | "enum" | "selector";
  /**
   * @minItems 1
   */
  options?: [string, ...string[]];
  source?: "session" | "project" | "peer";
};
export type PluginIcon =
  | "activity"
  | "alert"
  | "book"
  | "bot"
  | "box"
  | "bug"
  | "calendar"
  | "chart"
  | "chat"
  | "check"
  | "clock"
  | "cloud"
  | "code"
  | "database"
  | "diff"
  | "download"
  | "eye"
  | "file"
  | "folder"
  | "gauge"
  | "git-branch"
  | "git-commit"
  | "globe"
  | "history"
  | "image"
  | "inbox"
  | "key"
  | "layers"
  | "link"
  | "list"
  | "monitor"
  | "network"
  | "package"
  | "play"
  | "search"
  | "server"
  | "settings"
  | "shield"
  | "sparkles"
  | "table"
  | "tag"
  | "terminal"
  | "tool"
  | "trash"
  | "user"
  | "waypoints";
/**
 * 插件目录内的 HTML 文件，须放在子目录里。该子目录就是客户端可以读取的界面目录。
 */
export type PluginWebEntry = string;
export type PluginViewContent = PluginListView | PluginDetailView | PluginFormView;
export type PluginLink =
  PluginSessionLink | PluginFileLink | PluginArtifactFileLink | PluginDiffLink | PluginUrlLink | PluginRequestLink;
export type ProtocolError = UnsupportedCapability | CommandError1;
export type Capability =
  | "resume"
  | "steer"
  | "sessionMcp"
  | "disableBuiltinTools"
  | "nativeRemoteExec"
  | "permissionRequest"
  | "subSessions"
  | "usageReport"
  | "quotaReport"
  | "refreshQuota"
  | "checkCliUpdate"
  | "updateCli"
  | "reasoning"
  | "plan"
  | "planMode"
  | "subagents"
  | "fork"
  | "contextCompaction"
  | "imageInput"
  | "permissionModes";
export type SessionEvent =
  | SessionCreated
  | SessionUpdated
  | UnattendedChanged
  | RunStarted
  | RunEnded
  | TurnStarted
  | TurnEnded
  | ItemAdded
  | ItemUpdated
  | ItemDelta
  | UsageUpdated
  | SnapshotRequired
  | UnknownEvent;
export type RemoteHostInput =
  | HostRead
  | HostResolve
  | HostWrite
  | HostGlob
  | HostGrep
  | HostExec
  | HostProcess
  | HostStdin
  | HostCancel
  | HostProject;
export type PeerEvent = RemoteDelegationChanged | RemoteReceipt | RemoteTreeChanged | RemoteRunEvent;
export type RemoteDelegationChanged = {
  type: "RemoteDelegationChanged";
  key: RemoteDelegationKey;
  changeSeq: number;
  state: DelegationState;
  childSessionId?: string;
  revision: number;
  permissionMode?: DelegationPermissionMode;
  reason?: string;
  pending?: AttentionRef[];
};
export type RemoteRunData =
  | RemoteItemAdded
  | RemoteItemUpdated
  | RemoteItemDelta
  | RemoteOutputChunk
  | RemoteUsageUpdated
  | RemoteTurnEnded
  | RemoteChildStarted
  | RemoteChildEnded
  | RemoteInputAccepted
  | RemotePlanModeExited
  | RemoteBackgroundTool
  | RemoteBackgroundChanged
  | RemoteContinued
  | RemoteCallbackCancelled
  | RemoteCallback;
export type RemoteItem =
  AgentMessageItem | ReasoningItem | PlanItem | ToolItem | CompactionItem | ErrorItem | NoticeItem;

export interface Hello {
  type: "Hello";
  mcp?: McpContext;
  versions: VersionRange;
  features?: PeerFeatures;
}
export interface McpContext {
  sessionId: string;
  runId?: string;
}
export interface VersionRange {
  min: number;
  max: number;
}
export interface PeerFeatures {
  peerBinding?: boolean;
  remoteDelegation?: boolean;
  delegationSync?: boolean;
  remoteAttention?: boolean;
  agentApproval?: boolean;
  superAgentSettings?: boolean;
  sessionCollaboration?: boolean;
  plugins?: boolean;
  remoteRun?: boolean;
  attachments?: boolean;
  sessionImages?: boolean;
  artifactFiles?: boolean;
  artifacts?: boolean;
  workbench?: boolean;
  resourceAccess?: boolean;
  sessionManagement?: boolean;
  lanControl?: boolean;
  projectDirectories?: boolean;
  projectSetup?: boolean;
  assistSettings?: boolean;
  inputSuggestions?: boolean;
  builtinPlugins?: boolean;
  resultSubmission?: boolean;
  inputCommands?: boolean;
  fileSearch?: boolean;
  messageSearch?: boolean;
  projectRemoval?: boolean;
  daemonControl?: boolean;
  logManagement?: boolean;
  logExport?: boolean;
  displaySettings?: boolean;
  pluginPanels?: boolean;
  usageHistory?: boolean;
  contextRefresh?: boolean;
  remoteProjects?: boolean;
  instructionSettings?: boolean;
  questionCards?: boolean;
  steerReferences?: boolean;
  topics?: boolean;
  remoteMessages?: boolean;
  questionBatches?: boolean;
  questionSkipping?: boolean;
  sessionImport?: boolean;
  backgroundTasks?: boolean;
  sessionActivity?: boolean;
  sessionOverview?: boolean;
  snapshotPaging?: boolean;
  heartbeat?: boolean;
  relayControl?: boolean;
  relayService?: boolean;
  relayEnrollment?: boolean;
  hostRoutes?: boolean;
  directChannel?: boolean;
  directAssist?: boolean;
  remoteUpdate?: boolean;
  peerRelay?: boolean;
  sessionOrganization?: boolean;
  readSync?: boolean;
  delegationGroups?: boolean;
  projectAvatars?: boolean;
  partners?: boolean;
  favoriteModels?: boolean;
  projectPlugins?: boolean;
  proxySettings?: boolean;
  sessionWorktree?: boolean;
  sessionDeletion?: boolean;
}
export interface Welcome {
  type: "Welcome";
  relayTier?: RelayTier;
  versions: VersionRange;
  version: number;
  device?: Device;
  daemon?: DaemonInfo;
  features?: PeerFeatures;
}
export interface Device {
  type: "Device";
  id: string;
  name: string;
  icon?: DisplayIcon;
}
export interface EmojiIcon {
  type: "emoji";
  emoji: string;
}
export interface BuiltinIcon {
  type: "builtin";
  name: string;
  color?: string;
}
export interface DaemonInfo {
  version: string;
  install?: "app" | "standalone";
}
export interface Reject {
  type: "Reject";
  versions: VersionRange;
  reason: string;
}
export interface Request {
  type: "Request";
  requestId: string;
  command: Command;
}
export interface GetDaemonStatus {
  type: "GetDaemonStatus";
}
export interface StopDaemon {
  type: "StopDaemon";
  forcePid?: number;
}
export interface GetLogStatus {
  type: "GetLogStatus";
}
export interface SetTestLogging {
  type: "SetTestLogging";
  enabled: boolean;
}
export interface ClearLogs {
  type: "ClearLogs";
}
/**
 * 读取最近 24 小时的日常日志和测试日志。
 */
export interface ReadLogs {
  type: "ReadLogs";
}
export interface UpdateDevice {
  type: "UpdateDevice";
  name?: DisplayNameUpdate;
  icon?: DisplayIconUpdate;
}
export interface GetLanStatus {
  type: "GetLanStatus";
}
export interface SetLanEnabled {
  type: "SetLanEnabled";
  enabled: boolean;
  port?: number;
}
export interface GetDirectAssist {
  type: "GetDirectAssist";
}
export interface SetDirectAssist {
  type: "SetDirectAssist";
  enabled: boolean;
}
export interface GetRelayStatus {
  type: "GetRelayStatus";
}
/**
 * full=false 仅基础，full=true 使用密钥。协商 relayEnrollment 后可选自动领取或提交一次性领取码。未指定时沿用原设置。
 */
export interface SetRelay {
  type: "SetRelay";
  full?: boolean;
  autoIssue?: boolean;
  claimCode?: string;
  enabled: boolean;
  url?: string;
  accessToken?: string;
}
/**
 * 仅允许用户在本机显式备份当前中继的使用密钥。
 */
export interface ExportRelayKey {
  type: "ExportRelayKey";
}
/**
 * offer 是候选地址已收集齐的完整 SDP。
 */
export interface OpenDirectChannel {
  type: "OpenDirectChannel";
  offer: string;
}
/**
 * 带 updateId 时 update 只返回这一次的记录，省略时返回最近一次。
 */
export interface GetUpdateStatus {
  type: "GetUpdateStatus";
  updateId?: string;
}
/**
 * updateId 由请求方生成，重发同一 ID 不重复执行。interruptTasks 省略等同 false。
 */
export interface StartUpdate {
  type: "StartUpdate";
  updateId: string;
  component: UpdateComponent;
  targetVersion: ReleaseVersion;
  interruptTasks?: boolean;
}
export interface CreatePairingOffer {
  type: "CreatePairingOffer";
  crossNetwork?: boolean;
}
export interface ListTrustedClients {
  type: "ListTrustedClients";
}
export interface RevokeTrustedClient {
  type: "RevokeTrustedClient";
  clientId: string;
}
export interface ListProjects {
  type: "ListProjects";
  subscribe?: boolean;
}
export interface ListDirectory {
  type: "ListDirectory";
  path?: string;
}
export interface CreateDirectory {
  type: "CreateDirectory";
  parent: string;
  name: string;
}
export interface PreviewProject {
  type: "PreviewProject";
  path: string;
}
export interface AddProject {
  type: "AddProject";
  settings?: ProjectSettings;
  path: string;
}
export interface ProjectSettings {
  name?: DisplayNameUpdate;
  icon?: DisplayIconUpdate;
  avatar?: ProjectAvatarUpdate | null;
  avatarSource?: string;
  avatarShape?: ProjectAvatarShape;
  letterColor?: ProjectLetterColor | null;
  imageBackground?: ProjectImageBackground | null;
  pluginIds?: string[];
}
export interface TextAvatar {
  type: "text";
  /**
   * 最多两个字，按 grapheme 计，不能全为空白，由 daemon 检查。
   */
  text: string;
}
/**
 * 客户端裁好压好的正方形 PNG、JPEG 或 WebP，最大 64 KB。不合格时 daemon 报 InvalidArguments。
 */
export interface AvatarUpload {
  type: "image";
  data: string;
}
export interface UpdateProject {
  type: "UpdateProject";
  /**
   * 对已上传图片重新裁剪或换衬底时，核对原图仍是这一张。
   */
  expectedAvatarId?: string;
  avatarSource?: string;
  avatarShape?: ProjectAvatarShape;
  letterColor?: ProjectLetterColor | null;
  imageBackground?: ProjectImageBackground | null;
  projectId: string;
  name?: DisplayNameUpdate;
  icon?: DisplayIconUpdate;
  avatar?: ProjectAvatarUpdate | null;
  color?: string | null;
  group?: GroupUpdate;
  /**
   * 整体替换，空列表清除。
   */
  pluginIds?: string[];
}
export interface Group {
  /**
   * 新建分组时生成，用 UUID。
   */
  id: string;
  name: string;
}
export interface RemoveProject {
  type: "RemoveProject";
  projectId: string;
}
/**
 * 给这台电脑上的一个分组改名，name 为 null 时解散。
 */
export interface UpdateGroup {
  type: "UpdateGroup";
  list: "projects" | "sessions";
  groupId: string;
  name: DisplayNameUpdate;
}
export interface SearchFiles {
  type: "SearchFiles";
  projectId?: string;
  /**
   * 查该任务的实际工作目录，优先于 projectId。
   */
  sessionId?: string;
  query: string;
  limit: number;
}
export interface SearchMessages {
  type: "SearchMessages";
  /**
   * 只查指定对话，不限制单对话条数。
   */
  sessionId?: string;
  query: string;
  limit: number;
}
export interface ListRuntimes {
  type: "ListRuntimes";
  subscribe?: boolean;
}
export interface RefreshRuntime {
  type: "RefreshRuntime";
  runtimeId: string;
}
/**
 * 整体替换一个 Runtime 的常用模型，空列表表示都不设。
 */
export interface SetFavoriteModels {
  type: "SetFavoriteModels";
  runtimeId: string;
  /**
   * @maxItems 200
   */
  modelIds: string[];
}
export interface RefreshQuota {
  type: "RefreshQuota";
  runtimeId: string;
}
export interface CheckRuntimeUpdate {
  type: "CheckRuntimeUpdate";
  runtimeId: string;
}
export interface UpdateRuntime {
  type: "UpdateRuntime";
  runtimeId: string;
}
export interface ListWorktreeBranches {
  type: "ListWorktreeBranches";
  projectId: string;
}
export interface CreateSession {
  type: "CreateSession";
  projectId?: string;
  worktree?: SessionWorktreeOptions;
  runtimeId: string;
  canDelegate?: boolean;
  delegationTools?: boolean;
  unattended?: boolean;
  remote?: RemoteTarget;
  plugins?: SessionPlugin[];
  title?: string;
  config?: SessionConfig;
}
/**
 * 新建独立工作树。省略 baseBranch 从当前提交开始，省略 branchName 不绑定分支。
 */
export interface SessionWorktreeOptions {
  baseBranch?: string;
  branchName?: string;
}
export interface RemoteTarget {
  peerId: PeerId;
}
export interface SessionPlugin {
  pluginId: PluginId;
  /**
   * @minItems 1
   */
  projectIds?: [string, ...string[]];
  /**
   * Super Agent 负责的其他电脑上的项目。daemon 返回时同时给出 projectIds。
   *
   * @minItems 1
   */
  remoteProjects?: [ManagedRemoteProject, ...ManagedRemoteProject[]];
}
export interface ManagedRemoteProject {
  peerId: PeerId;
  projectId: string;
  /**
   * 由 daemon 在选定时填写，对方离线时仍能显示。
   */
  name?: string;
  /**
   * 电脑名称，由 daemon 填写。
   */
  computer?: string;
}
export interface SessionConfig {
  modelId?: string;
  options?: {
    [k: string]: string | boolean;
  };
  permissionMode?: PermissionMode;
  planMode?: boolean;
}
export interface ForkSession {
  type: "ForkSession";
  sessionId: string;
  at: ForkPoint;
  title?: string;
  replayBudgetTokens?: number;
}
export interface ForkPoint {
  kind: "turn" | "item";
  id: string;
}
/**
 * 仅限用户。at、continueFrom、proposal 最多给一项，都省略时从零开始。
 */
export interface OpenTopic {
  type: "OpenTopic";
  /**
   * Super Agent 的会话 ID。
   */
  sessionId: string;
  at?: ForkPoint;
  /**
   * 接着这个话题开，它须属于同一个 Super Agent。
   */
  continueFrom?: string;
  /**
   * 同时归档 continueFrom 指定的话题。
   */
  archivePrevious?: boolean;
  proposal?: TopicProposalRef;
  runtimeId?: string;
  config?: SessionConfig;
  title?: string;
  message?: TopicMessage;
}
/**
 * topicProposal 条目中的一项。标题和第一句话取自该项。
 */
export interface TopicProposalRef {
  itemId: string;
  topicId: string;
  /**
   * 用户明确要求在已建话题里重发未发出的首句。
   */
  retryFirstMessage?: boolean;
}
/**
 * 话题的第一条消息，各字段含义同 SendTurn。
 */
export interface TopicMessage {
  text: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  attachments?: [AttachmentId, ...AttachmentId[]];
  references?: SessionReferences;
  remoteReferences?: RemoteSessionReferences;
  resourceReferences?: ResourceReferences;
  partners?: PartnerMentions;
}
export interface ResourceReference {
  pluginId: string;
  kind: string;
  id: string;
  title: string;
  source?: ResourceSource;
  /**
   * 仅工作台待办可传 true，表示开始做。
   */
  start?: boolean;
}
export interface ResourceSource {
  deviceId: WorkbenchId;
  name: string;
  grant: ResourceToken;
}
/**
 * 派活或 @ 时的搭档。之后改名或删除，这里不变。
 */
export interface PartnerRef {
  id: string;
  name: string;
}
/**
 * 仅限 MCP。Super Agent 在当前活跃轮次提议话题，由用户决定是否开始。
 */
export interface ProposeTopics {
  type: "ProposeTopics";
  sessionId: string;
  /**
   * @minItems 1
   * @maxItems 5
   */
  topics:
    | [TopicDraft]
    | [TopicDraft, TopicDraft]
    | [TopicDraft, TopicDraft, TopicDraft]
    | [TopicDraft, TopicDraft, TopicDraft, TopicDraft]
    | [TopicDraft, TopicDraft, TopicDraft, TopicDraft, TopicDraft];
}
export interface TopicDraft {
  title: string;
  /**
   * 开始后发出的第一句话。
   */
  message: string;
  /**
   * 这个话题要定的事。
   */
  toDecide: string;
}
/**
 * 仅限 MCP。话题在当前活跃轮次交回结论，可以多次交回。
 */
export interface SubmitTopic {
  type: "SubmitTopic";
  sessionId: string;
  conclusion: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  evidence?: [string, ...string[]];
  noEvidenceReason?: string;
  /**
   * 聊清楚后还要做的事，没有时为空数组。工具要求必填。
   *
   * @maxItems 10
   */
  tasks?:
    | []
    | [TopicTask]
    | [TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask];
  /**
   * @maxItems 50
   */
  files?: string[];
}
/**
 * 话题交回的一件后续任务。
 */
export interface TopicTask {
  title: string;
  request: string;
  /**
   * 还要用户决定的事。
   */
  decision?: string;
}
/**
 * 仅限 MCP。在当前活跃轮次写一张提问卡，不等待回答。
 */
export interface AskQuestions {
  type: "AskQuestions";
  sessionId: string;
  questions: BatchQuestions;
}
export interface BatchQuestion {
  question: string;
  /**
   * 处理后显示记录用的短名。
   */
  title: string;
  /**
   * 第一项是推荐。自己输入由客户端固定加在最后，不列在这里。
   *
   * @minItems 2
   * @maxItems 3
   */
  options: [BatchOption, BatchOption] | [BatchOption, BatchOption, BatchOption];
}
export interface BatchOption {
  label: string;
  /**
   * 一句取舍。
   */
  description: string;
}
export interface SetUnattended {
  type: "SetUnattended";
  sessionId: string;
  enabled: boolean;
}
export interface ListSessions {
  type: "ListSessions";
  projectId?: string;
  includeArchived?: boolean;
  subscribe?: boolean;
}
export interface ListImportableSessions {
  type: "ListImportableSessions";
  projectId: string;
}
export interface ImportSession {
  type: "ImportSession";
  projectId: string;
  runtimeId: string;
  nativeSessionId: string;
}
export interface UpdateSession {
  type: "UpdateSession";
  sessionId: string;
  title?: string;
  archived?: boolean;
  /**
   * 用户确认归档时停止原生后台工作。
   */
  stopBackground?: boolean;
  pinned?: boolean;
  pin?: PinScope | null;
  snoozedUntil?: number | null;
  /**
   * 设置已读位置，允许回退，传 null 清除。
   */
  readSeq?: number | null;
  group?: GroupUpdate;
}
/**
 * 永久删除 Super Agent 及其名下全部话题和本机派出的任务，无法恢复。
 */
export interface DeleteSession {
  type: "DeleteSession";
  sessionId: string;
}
export interface SendTurn {
  type: "SendTurn";
  references?: SessionReferences;
  remoteReferences?: RemoteSessionReferences;
  resourceReferences?: ResourceReferences;
  partners?: PartnerMentions;
  sessionId: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  attachments?: [AttachmentId, ...AttachmentId[]];
  answers?: QuestionBatchAnswers;
  /**
   * 发送时已看到的待答问题 ID，空数组表示不跳过任何问题。仅限本对话。
   */
  skipQuestions?: string[];
  text: string;
  config?: SessionConfig;
}
/**
 * 随用户消息提交的提问卡回答。
 */
export interface QuestionBatchAnswers {
  /**
   * questionBatch 条目的 ID。
   */
  itemId: string;
  results: BatchResults;
}
/**
 * 选了某项带 option，自己输入带 text，没答为空对象。
 */
export interface BatchResult {
  /**
   * 所选选项的下标，从 0 开始。
   */
  option?: number;
  text?: string;
}
export interface ReadReference {
  type: "ReadReference";
  sessionId: string;
  cursor?: string;
}
/**
 * 仅限本机 MCP。给用户 @ 过、来过信或自己派出的会话发消息，对方忙时由 daemon 插话或排队。
 */
export interface SendSessionMessage {
  type: "SendSessionMessage";
  sessionId: string;
  text: string;
}
export interface SteerTurn {
  type: "SteerTurn";
  references?: SessionReferences;
  remoteReferences?: RemoteSessionReferences;
  resourceReferences?: ResourceReferences;
  partners?: PartnerMentions;
  sessionId: string;
  turnId: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  attachments?: [AttachmentId, ...AttachmentId[]];
  answers?: QuestionBatchAnswers;
  /**
   * 发送时已看到的待答问题 ID，空数组表示不跳过任何问题。仅限本对话。
   */
  skipQuestions?: string[];
  text: string;
}
export interface UploadAttachment {
  type: "UploadAttachment";
  attachmentId: AttachmentId;
  name: string;
  size: number;
  offset: number;
  data: string;
}
export interface ReadAttachment {
  type: "ReadAttachment";
  attachmentId: AttachmentId;
  offset?: number;
}
export interface ListArtifacts {
  type: "ListArtifacts";
  projectId?: string;
  sessionId?: string;
  query?: string;
  limit?: number;
}
export interface GetArtifact {
  type: "GetArtifact";
  artifactId: ArtifactId;
  version?: number;
}
export interface DeleteArtifact {
  type: "DeleteArtifact";
  artifactId: ArtifactId;
}
export interface GrantResource {
  type: "GrantResource";
  kind: ResourceKind;
  id: WorkbenchId;
  deviceId: WorkbenchId;
}
export interface UseResource {
  type: "UseResource";
  grant: ResourceToken;
  command: ResourceCommand;
}
export interface GetTodo {
  type: "GetTodo";
  todoId: WorkbenchId;
}
export interface UpdateTodo {
  type: "UpdateTodo";
  todoId: WorkbenchId;
  title?: string;
  description?: string | null;
  projectId?: string | null;
  quadrant?: TodoQuadrant | null;
  dueDate?: string | null;
  noteId?: WorkbenchId | null;
  status?: TodoStatus;
}
export interface StartTodo {
  type: "StartTodo";
  todoId: WorkbenchId;
  session: WorkbenchSession;
}
export interface WorkbenchSession {
  deviceId: string;
  sessionId: string;
  title: string;
  usedAt: number;
}
export interface GetNote {
  type: "GetNote";
  noteId: WorkbenchId;
}
export interface UseNote {
  type: "UseNote";
  noteId: WorkbenchId;
  session: WorkbenchSession;
  project?: WorkbenchProject;
}
export interface WorkbenchProject {
  deviceId: string;
  projectId: string;
  name: string;
}
export interface UploadArtifactFile {
  type: "UploadArtifactFile";
  artifactId: ArtifactId;
  uploadId: WorkbenchId;
  path: string;
  size: number;
  offset: number;
  data: string;
}
export interface PublishArtifactVersion {
  type: "PublishArtifactVersion";
  artifactId: ArtifactId;
  uploadId: WorkbenchId;
  entry: string;
  title?: string;
}
export interface ResourceReply {
  type: "ResourceReply";
  callId: string;
  data: ResourceReplyData;
}
export interface ResourceResult {
  type: "ResourceResult";
  result: ResourceCommandResult;
}
export interface TodoResult {
  type: "TodoResult";
  previousStatus?: TodoStatus;
  todo: TodoSummary;
}
export interface TodoSummary {
  id: WorkbenchId;
  title: string;
  description?: string;
  projectId?: string;
  quadrant?: TodoQuadrant;
  dueDate?: string;
  status: TodoStatus;
  note?: TodoNote;
  sessions: WorkbenchSessions;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}
export interface TodoNote {
  deviceId?: WorkbenchId;
  id: WorkbenchId;
  title: string;
}
export interface NoteDetailResult {
  type: "NoteDetailResult";
  note: NoteDetail;
}
export interface NoteDetail {
  id: WorkbenchId;
  title: string;
  kind: NoteKind;
  url?: NoteUrl;
  site?: string;
  author?: string;
  publishedDate?: string;
  summary?: string;
  coverPath?: string;
  imageCount: number;
  totalBytes: number;
  projects: NoteProjects;
  sessions: WorkbenchSessions;
  createdAt: number;
  updatedAt: number;
  markdown: string;
}
export interface ArtifactDetailResult {
  type: "ArtifactDetailResult";
  artifact: ArtifactDetail;
}
export interface ArtifactDetail {
  id: ArtifactId;
  title: string;
  kind: ArtifactKind;
  latestVersion: number;
  entry: string;
  fileCount: number;
  totalBytes: number;
  sourceSessionId?: string;
  projectId?: string;
  createdAt: number;
  updatedAt: number;
  versions: ArtifactVersionInfo[];
  /**
   * @minItems 1
   * @maxItems 256
   */
  files?: [ArtifactFileInfo, ...ArtifactFileInfo[]];
}
export interface ArtifactVersionInfo {
  version: number;
  entry: string;
  fileCount: number;
  totalBytes: number;
  createdAt: number;
}
export interface ArtifactFileInfo {
  path: string;
  mimeType: string;
  size: number;
}
export interface ArtifactFileData {
  type: "ArtifactFileData";
  version: string;
  mimeType: string;
  size: number;
  offset: number;
  data: string;
}
export interface ArtifactPublished {
  type: "ArtifactPublished";
  artifact: ArtifactSummary;
}
export interface ArtifactSummary {
  id: ArtifactId;
  title: string;
  kind: ArtifactKind;
  latestVersion: number;
  entry: string;
  fileCount: number;
  totalBytes: number;
  sourceSessionId?: string;
  projectId?: string;
  createdAt: number;
  updatedAt: number;
}
export interface Ok {
  type: "Ok";
}
export interface CommandError {
  type: "CommandError";
  code: string;
  message: string;
  /**
   * 造成这次拒绝的会话。
   */
  sessionId?: string;
}
export interface ListTodos {
  type: "ListTodos";
  cursor?: string;
}
export interface ImportTodo {
  type: "ImportTodo";
  todo: TodoSummary;
}
export interface CreateTodo {
  type: "CreateTodo";
  todoId: WorkbenchId;
  title: string;
  description?: string;
  projectId?: string;
  quadrant?: TodoQuadrant;
  dueDate?: string;
  noteId?: WorkbenchId;
}
export interface DeleteTodo {
  type: "DeleteTodo";
  todoId: WorkbenchId;
}
export interface ListNotes {
  type: "ListNotes";
  cursor?: string;
}
export interface FetchNote {
  type: "FetchNote";
  url: NoteUrl;
  method?: NoteFetchMethod;
}
export interface SaveNote {
  type: "SaveNote";
  noteId: WorkbenchId;
  draftId?: WorkbenchId;
  markdown?: string;
  url?: NoteUrl;
  title?: string;
  projects?: NoteProjects;
}
export interface UpdateNote {
  type: "UpdateNote";
  noteId: WorkbenchId;
  title?: string;
  markdown?: string;
  projects?: NoteProjects;
}
export interface DeleteNote {
  type: "DeleteNote";
  noteId: WorkbenchId;
}
export interface StopBackgroundTask {
  type: "StopBackgroundTask";
  sessionId: string;
  taskId: string;
}
export interface CancelTurn {
  type: "CancelTurn";
  sessionId: string;
  turnId: string;
}
export interface CancelSession {
  type: "CancelSession";
  sessionId: string;
}
export interface DecideApproval {
  type: "DecideApproval";
  sessionId: string;
  approvalId: string;
  decision: ApprovalDecision;
}
export interface DecideAgentApproval {
  type: "DecideAgentApproval";
  approvalId: string;
  decision: "allowOnce" | "escalate";
  reason?: string;
}
/**
 * 仅限 MCP。为当前活跃轮次提交结果，同一轮以最后一次为准。
 */
export interface SubmitResult {
  type: "SubmitResult";
  sessionId: string;
  outcome: ResultOutcome;
  summary: string;
  /**
   * @maxItems 5
   */
  openIssues?:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string];
  decision?: string;
}
export interface AnswerQuestion {
  type: "AnswerQuestion";
  sessionId: string;
  questionId: string;
  answer: QuestionAnswer;
}
export interface QuestionAnswer {
  selected: string[];
  text: string;
  mcpContent?: {
    [k: string]: McpFormValue;
  };
}
/**
 * 用户跳过一张普通问题或提问卡，不选择任何选项。
 */
export interface SkipQuestion {
  type: "SkipQuestion";
  sessionId: string;
  questionId: string;
}
export interface Handoff {
  type: "Handoff";
  sessionId: string;
  remote?: RemoteTarget;
  toRuntimeId: string;
  config?: SessionConfig;
}
export interface PreviewHandoff {
  type: "PreviewHandoff";
  sessionId: string;
}
export interface ReadDelegation {
  type: "ReadDelegation";
  delegationId: string;
  revision?: number;
  cursor?: string;
  query?: string;
}
export interface ReadHistory {
  type: "ReadHistory";
  sessionId: string;
  cursor?: string;
}
export interface Subscribe {
  type: "Subscribe";
  sessionId: string;
  cursor: number;
}
export interface Unsubscribe {
  type: "Unsubscribe";
  streamId: string;
}
export interface GetSnapshot {
  type: "GetSnapshot";
  sessionId: string;
  /**
   * 只取最近这么多条，协商 snapshotPaging 后才能传。省略时返回整份快照。
   */
  limit?: number;
  /**
   * 上一次结果里的 before，取它之前的一页。
   */
  before?: string;
}
export interface Delegate {
  type: "Delegate";
  sourceProjectId?: string;
  sessionId: string;
  delegationId: string;
  targetRuntimeId: string;
  canDelegate: boolean;
  worktree?: boolean;
  targetDeviceId?: string;
  projectId?: string;
  task: string;
  config?: SessionConfig;
  notification?: DelegationNotification;
  targetPeerId?: PeerId;
  base?: DelegationBase;
  /**
   * 对话分组的名字。同一范围里有同名分组就加入，没有就新建。
   */
  group?: string;
  /**
   * 派给这个搭档。targetRuntimeId 须是它的 Agent，config 只填要临时替换的项。
   */
  partnerId?: string;
  fetch?: boolean;
}
export interface Branch {
  type: "Branch";
  value: string;
  resolvedCommit?: CommitId;
}
export interface Commit {
  type: "Commit";
  value: CommitId;
  resolvedCommit?: CommitId;
}
export interface DecideDelegation {
  type: "DecideDelegation";
  sessionId: string;
  delegationId: string;
  decision: DelegationDecision;
}
export interface CancelDelegation {
  type: "CancelDelegation";
  sessionId: string;
  delegationId: string;
}
export interface GetDelegationTree {
  type: "GetDelegationTree";
  sessionId: string;
}
export interface SetDelegationTools {
  type: "SetDelegationTools";
  sessionId: string;
  enabled: boolean;
}
export interface GetGlobalDelegationTools {
  type: "GetGlobalDelegationTools";
}
export interface SetGlobalDelegationTools {
  type: "SetGlobalDelegationTools";
  enabled: boolean;
  /**
   * 协作需要审批。省略时保持不变。
   */
  requireApproval?: boolean;
}
export interface GetAgentApproval {
  type: "GetAgentApproval";
}
export interface SetAgentApproval {
  type: "SetAgentApproval";
  sessions: boolean;
  superAgent: boolean;
}
export interface SetSuperAgentSettings {
  type: "SetSuperAgentSettings";
  sessionId: string;
  agentApproval?: boolean | null;
  roleInstructions?: string | null;
  avatar?: AvatarUpdate | null;
}
/**
 * 读取 Super Agent 当前上传的头像。
 */
export interface ReadAvatar {
  type: "ReadAvatar";
  sessionId: string;
}
/**
 * 读取项目当前上传的头像。
 */
export interface ReadProjectAvatar {
  type: "ReadProjectAvatar";
  projectId: string;
}
export interface GetAssistSettings {
  type: "GetAssistSettings";
}
export interface SetAssistSettings {
  type: "SetAssistSettings";
  title?: AssistModel;
  suggestion?: AssistModel;
}
export interface AssistModel {
  mode: "auto" | "model" | "off";
  runtimeId?: string;
  model?: string;
}
/**
 * 从新到旧列出模型请求。since 含本刻，until 不含。
 */
export interface ListUsageRequests {
  type: "ListUsageRequests";
  /**
   * 单会话汇总及最近最多 12 次主线测速。需 sessionId，不带时间范围和游标。
   */
  overview?: boolean;
  sessionId?: string;
  since?: number;
  until?: number;
  cursor?: string;
  limit?: number;
}
/**
 * 合计模型请求。省略 groupBy 时只返回一组。
 */
export interface SummarizeUsage {
  type: "SummarizeUsage";
  sessionId?: string;
  since?: number;
  until?: number;
  groupBy?: "session" | "runtime" | "model";
}
/**
 * 仅限 Super Agent 会话。换成同一 Runtime 的新原生会话，带上 Tenon 整理的内容。
 */
export interface RefreshContext {
  type: "RefreshContext";
  sessionId: string;
}
export interface GetContextStatus {
  type: "GetContextStatus";
  sessionId: string;
}
export interface GetContextSettings {
  type: "GetContextSettings";
}
export interface SetContextSettings {
  type: "SetContextSettings";
  autoRefreshPercent: number;
}
export interface GetInstructionSettings {
  type: "GetInstructionSettings";
}
export interface SetInstructionSettings {
  type: "SetInstructionSettings";
  base?: boolean;
  questionCards?: boolean;
}
export interface GetProxySettings {
  type: "GetProxySettings";
}
export interface SetProxySettings {
  type: "SetProxySettings";
  system: boolean;
}
export interface ListPartners {
  type: "ListPartners";
}
/**
 * ID 由客户端生成，已存在时整体替换。
 */
export interface SavePartner {
  type: "SavePartner";
  partner: Partner;
}
/**
 * 用户在某个 Agent 上预设的分工，由 daemon 保存，供派活使用。
 */
export interface Partner {
  id: string;
  name: string;
  runtimeId: string;
  config: SessionConfig;
  /**
   * 适合做什么，供其他 Agent 选用时参考。
   */
  description?: string;
  instructions?: string;
}
export interface RemovePartner {
  type: "RemovePartner";
  partnerId: string;
}
export interface SuggestInput {
  type: "SuggestInput";
  sessionId: string;
  turnId: string;
}
export interface ListCommands {
  type: "ListCommands";
  projectId?: string;
  sessionId?: string;
  remote?: RemoteTarget;
  runtimeId?: string;
}
export interface GetSessionInjections {
  type: "GetSessionInjections";
  /**
   * 桌面展开时按需附带当前 Agent 的分类明细或可加载的定义。
   */
  includeContext?: boolean;
  sessionId: string;
}
export interface GetPeerIdentity {
  type: "GetPeerIdentity";
}
export interface PairPeer {
  type: "PairPeer";
  link: string;
}
/**
 * 登记对方的地址和 relay，整体替换已保存的内容。至少有一个地址或 relay。没有协商 peerRelay 时不能带 relay，也不能没有地址。
 */
export interface RegisterPeerTarget {
  type: "RegisterPeerTarget";
  peerId: PeerId;
  deviceId: string;
  name: string;
  addresses: string[];
  relay?: HostRelay;
  pairedClientId: string;
}
/**
 * url 和 routeId 与配对链接的 relay 和 route 含义相同。stunAddress 是 relay 的公网 IPv4，供两端做 STUN，省略时用 relay 主机名。routeId 不写进日志。
 */
export interface HostRelay {
  url: string;
  routeId: string;
  stunAddress?: string;
}
export interface ListPeers {
  type: "ListPeers";
  subscribe?: boolean;
}
export interface SetPeerEnabled {
  type: "SetPeerEnabled";
  peerId: PeerId;
  enabled: boolean;
}
export interface GetPeerGrant {
  type: "GetPeerGrant";
  peerId: PeerId;
}
export interface SetPeerGrant {
  type: "SetPeerGrant";
  peerId: PeerId;
  enabled?: boolean;
  access?: PeerAccess;
  /**
   * 只为旧客户端保留。调低授权会被拒绝，改用 enabled 关闭。
   */
  projectOverrides?: ProjectGrant[];
}
export interface ProjectGrant {
  projectId: string;
  access: PeerAccess;
}
export interface ForgetPeer {
  type: "ForgetPeer";
  peerId: PeerId;
}
export interface ListDelegationTargets {
  type: "ListDelegationTargets";
  sourceProjectId?: string;
  sessionId: string;
  peerId?: PeerId;
  /**
   * peerId 指定的电脑上的项目。
   */
  projectId?: string;
}
export interface ListRemoteProjects {
  type: "ListRemoteProjects";
  /**
   * 同时列出这个 Super Agent 已选但当前不可用的项目。
   */
  sessionId?: string;
}
export interface ListPeerProjects {
  type: "ListPeerProjects";
}
export interface ListPeerSessions {
  type: "ListPeerSessions";
  peerId?: PeerId;
  projectId: string;
}
export interface ReadPeerSession {
  type: "ReadPeerSession";
  sessionId: string;
  /**
   * 会话须属于其中一个项目。用户明确引用的会话省略此项。
   *
   * @minItems 1
   */
  projectIds?: [string, ...string[]];
  cursor?: string;
}
/**
 * A 的 daemon 向 B 查询分组，用来判断新任务能进哪个对话分组。
 */
export interface ListPeerGroups {
  type: "ListPeerGroups";
}
export interface BindDelegationPeer {
  type: "BindDelegationPeer";
  daemonPublicKey: PeerId;
  deviceId: string;
  name: string;
}
export interface ResolveDelegationTarget {
  type: "ResolveDelegationTarget";
  targetRuntimeId?: string;
  projectId?: string;
  repositoryKey?: string;
  base?: DelegationBase;
  /**
   * 用 projectId 指定的项目当前的 HEAD 作为基线，不能同时给出 base。
   */
  head?: true;
  fetch?: boolean;
}
export interface AcceptRemoteDelegation {
  type: "AcceptRemoteDelegation";
  key: RemoteDelegationKey;
  targetRuntimeId: string;
  projectId: string;
  base: DelegationBase;
  fetch?: boolean;
  task: string;
  config?: SessionConfig;
  notification: DelegationNotification;
  canDelegate: boolean;
  submitResult?: boolean;
  group?: Group;
  parentContext: ParentContext;
}
export interface RemoteDelegationKey {
  parentSessionId: string;
  delegationId: string;
}
export interface ParentContext {
  rootDeviceId: string;
  rootSessionId: string;
  /**
   * @minItems 1
   * @maxItems 5
   */
  path:
    | [SessionRef]
    | [SessionRef, SessionRef]
    | [SessionRef, SessionRef, SessionRef]
    | [SessionRef, SessionRef, SessionRef, SessionRef]
    | [SessionRef, SessionRef, SessionRef, SessionRef, SessionRef];
  permissionMode: DelegationPermissionMode;
  authorizedMode?: DelegationPermissionMode;
  unattended: boolean;
  canSteer: boolean;
}
export interface SessionRef {
  deviceId: string;
  sessionId: string;
}
export interface WatchRemoteDelegation {
  type: "WatchRemoteDelegation";
  key: RemoteDelegationKey;
  afterRevision: number;
  afterChangeSeq?: number;
}
export interface GetRemoteDelegation {
  type: "GetRemoteDelegation";
  key: RemoteDelegationKey;
  afterRevision: number;
}
export interface AckRemoteReceipt {
  type: "AckRemoteReceipt";
  key: RemoteDelegationKey;
  revision: number;
  turnId: string;
}
export interface DecideRemoteApproval {
  type: "DecideRemoteApproval";
  key: RemoteDelegationKey;
  approvalId: string;
  decision: "allowOnce" | "escalate";
  reason?: string;
}
export interface CancelRemoteDelegation {
  type: "CancelRemoteDelegation";
  key: RemoteDelegationKey;
  cancelId: string;
}
/**
 * 发起会话给自己派到对端的子会话发消息。MCP 门面发给 A，A 再原样发给 B。
 */
export interface SendRemoteMessage {
  type: "SendRemoteMessage";
  key: RemoteDelegationKey;
  /**
   * 幂等键。结果不明时用同一个值重发。
   */
  messageId: string;
  text: string;
  /**
   * 插入子会话正在进行的一轮。省略时开始新一轮。
   */
  steer?: boolean;
}
export interface GetRemoteDelegationTree {
  type: "GetRemoteDelegationTree";
  key: RemoteDelegationKey;
}
export interface GetRemoteExecution {
  type: "GetRemoteExecution";
  peerId: PeerId;
  runtimeId: string;
}
export interface SetRemoteExecution {
  type: "SetRemoteExecution";
  peerId: PeerId;
  runtimeId: string;
  enabled: boolean;
}
export interface RemoteHostReply {
  type: "RemoteHostReply";
  runId: string;
  callId: string;
  data: RemoteHostData;
}
export interface HostChunk {
  type: "chunk";
  text: string;
  stream?: "stdout" | "stderr";
  path?: string;
}
export interface HostReady {
  type: "ready";
}
export interface HostExit {
  type: "exit";
  code?: number;
  cancelled: boolean;
  timedOut: boolean;
}
export interface HostDone {
  type: "done";
  cwd?: string;
  platform?: string;
}
export interface HostError {
  type: "error";
  message: string;
}
export interface ListRemoteRuntimes {
  type: "ListRemoteRuntimes";
}
export interface ListRemoteCommands {
  type: "ListRemoteCommands";
  runtimeId: string;
  /**
   * @maxItems 512
   */
  skills: {
    name: string;
    header: string;
  }[];
}
export interface OpenRemoteRun {
  type: "OpenRemoteRun";
  sessionId: string;
  runId: string;
  runtimeId: string;
  resumeRunId?: string;
  config: SessionConfig;
  unattended: boolean;
  /**
   * A 保存用户附件的目录，读取时不另行审批。
   */
  attachments?: string;
  tools: PluginTool[];
  /**
   * tools 中由发起端内置插件提供的工具名，以及协作不需要审批时的协作工具名。缺省时不声明免审批。
   */
  builtinPluginTools?: string[];
}
export interface PluginTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    [k: string]: unknown;
  };
}
export interface WatchRemoteRun {
  type: "WatchRemoteRun";
  runId: string;
}
export interface RemoteRunInput {
  type: "RemoteRunInput";
  runId: string;
  input: RemoteSend | RemoteSteer | RemoteStopBackgroundTask | RemoteCancel | RemoteConfigure | RemoteClose;
}
export interface RemoteSend {
  type: "send";
  turn: Turn;
  /**
   * 接着读原生端自己开始的续写，不发送输入。沿用 B 上已生效的配置。
   */
  continues?: true;
  images?: RemoteImage[];
}
export interface Turn {
  type: "Turn";
  references?: SessionReferences;
  remoteReferences?: RemoteSessionReferences;
  resourceReferences?: ResourceReferences;
  partners?: PartnerMentions;
  replyFrom?: string;
  origin?: {
    kind: "plugin";
    pluginId: PluginId;
  };
  id: string;
  runId: string;
  text: string;
  config: SessionConfig;
  status: ExecutionStatus;
  error?: TurnError;
  reason?: string;
  startedAt?: number;
  endedAt?: number;
}
export interface TurnError {
  kind:
    | "quota_exhausted"
    | "rate_limited"
    | "authentication_failed"
    | "model_not_found"
    | "overloaded"
    | "transport"
    | "plugin"
    | "other";
  retryAt?: number;
}
/**
 * A 上的图片附件，由 B 经 RemoteHostCall 读取内容。
 */
export interface RemoteImage {
  path: string;
  mimeType: string;
}
export interface RemoteSteer {
  type: "steer";
  /**
   * 需要在原生端入队时通知调用端的插话标识。
   */
  steerId?: string;
  turnId: string;
  text: string;
  images?: RemoteImage[];
}
export interface RemoteStopBackgroundTask {
  type: "stopBackgroundTask";
  taskId: string;
}
export interface RemoteCancel {
  type: "cancel";
  turnId: string;
}
export interface RemoteConfigure {
  type: "configure";
  config: SessionConfig;
  unattended: boolean;
}
export interface RemoteClose {
  type: "close";
}
export interface ResolveRemoteCallback {
  type: "ResolveRemoteCallback";
  runId: string;
  callbackId: string;
  result: RemoteApprovalResult | RemoteQuestionResult | RemoteQuestionSkip | RemoteToolResult;
}
export interface RemoteApprovalResult {
  type: "approval";
  decision: ApprovalDecision;
}
export interface RemoteQuestionResult {
  type: "question";
  answer: QuestionAnswer;
}
/**
 * 仅响应明确带 canSkip 的普通提问。用户自行发出消息时不再重复发送跳过通知。
 */
export interface RemoteQuestionSkip {
  type: "questionSkipped";
  byMessage?: boolean;
}
export interface RemoteToolResult {
  type: "toolCall";
  text: string;
  isError?: boolean;
}
export interface InspectPlugin {
  type: "InspectPlugin";
  path: string;
}
export interface InstallPlugin {
  type: "InstallPlugin";
  path: string;
  digest: string;
  link?: boolean;
}
export interface SetPluginEnabled {
  type: "SetPluginEnabled";
  pluginId: PluginId;
  enabled: boolean;
  autoBind?: boolean;
}
export interface RemovePlugin {
  type: "RemovePlugin";
  pluginId: PluginId;
}
export interface ListPlugins {
  type: "ListPlugins";
  subscribe?: boolean;
}
export interface GetPluginView {
  type: "GetPluginView";
  pluginId: PluginId;
  viewId: PluginViewId;
  sessionId?: string;
  projectId?: string;
  subscribe?: boolean;
}
export interface GetPluginAsset {
  type: "GetPluginAsset";
  pluginId: PluginId;
  path: string;
  offset?: number;
}
export interface OpenPluginPanel {
  type: "OpenPluginPanel";
  pluginId: PluginId;
  viewId: PluginViewId;
  sessionId?: string;
  projectId?: string;
  locale?: "zh" | "en";
  state?: JsonValue;
}
export interface PluginPanelMessage {
  type: "PluginPanelMessage";
  streamId: string;
  payload: JsonValue;
}
export interface ClosePluginPanel {
  type: "ClosePluginPanel";
  streamId: string;
}
export interface InvokePluginAction {
  type: "InvokePluginAction";
  pluginId: PluginId;
  actionId: string;
  viewId?: PluginViewId;
  itemId?: string;
  sessionId?: string;
  projectId?: string;
  values: PluginActionValues;
}
export interface PluginActionValues {
  [k: string]: string | boolean;
}
export interface SetSessionPlugins {
  type: "SetSessionPlugins";
  sessionId: string;
  plugins: SessionPlugin[];
}
export interface CallPluginTool {
  type: "CallPluginTool";
  name: string;
  arguments: PluginToolArguments;
}
export interface PluginToolArguments {
  [k: string]: JsonValue;
}
export interface Response {
  type: "Response";
  requestId: string;
  result: CommandResult;
}
export interface DaemonStatus {
  type: "DaemonStatus";
  busy: boolean;
}
export interface LogStatus {
  type: "LogStatus";
  testEnabled: boolean;
  testExpiresAt?: number;
  sizeBytes: number;
  writeStopped: boolean;
}
export interface LogData {
  type: "LogData";
  /**
   * gzip 压缩的 JSONL，最多 512 KiB，再编码为 base64。
   */
  data: string;
  /**
   * 是否因超限丢弃了较早的日志。
   */
  truncated: boolean;
}
export interface LanStatus {
  type: "LanStatus";
  tailscaleAddress?: string;
  enabled: boolean;
  port: number;
}
export interface DirectAssistStatus {
  type: "DirectAssistStatus";
  enabled: boolean;
  state?: "waiting" | "connecting" | "online" | "unavailable";
}
/**
 * state 只在开启时出现，reason 只在 state 为 stopped 时出现。
 */
export interface RelayStatus {
  type: "RelayStatus";
  autoIssue?: boolean;
  full?: boolean;
  tier?: RelayTier1;
  keyStatus?: "valid" | "disabled" | "exhausted" | "invalid";
  remainingBytes?: number;
  renewsAt?: number;
  enabled: boolean;
  url?: string;
  state?: "connecting" | "online" | "stopped";
  reason?: "unauthorized" | "routeDenied" | "unsupportedVersion" | "replaced";
}
export interface RelayKeyBackup {
  type: "RelayKeyBackup";
  url: string;
  accessToken: string;
}
/**
 * answer 是候选地址已收集齐的完整 SDP。
 */
export interface DirectChannelAnswer {
  type: "DirectChannelAnswer";
  answer: string;
}
/**
 * 没有安装 App 时省略 app。没有对应的更新记录时省略 update。
 */
export interface UpdateStatus {
  type: "UpdateStatus";
  daemon: DaemonUpdateInfo;
  app?: AppUpdateInfo;
  update?: UpdateRecord;
}
/**
 * blockedReason 只在不能更新时出现，是可扩充的原因码。
 */
export interface DaemonUpdateInfo {
  version: string;
  install?: "app" | "standalone";
  blockedReason?: string;
}
/**
 * blockedReason 只在不能更新时出现，是可扩充的原因码。
 */
export interface AppUpdateInfo {
  version: string;
  running: boolean;
  blockedReason?: string;
}
/**
 * 进行中只有 phase，结束后只有 result。updatedAt 是最近一次变化的时间，结束后即结束时间。
 */
export interface UpdateRecord {
  updateId: string;
  component: UpdateComponent;
  targetVersion: ReleaseVersion;
  phase?: "downloading" | "installing" | "restarting";
  downloadedBytes?: number;
  totalBytes?: number;
  result?:
    | "succeeded"
    | "upToDate"
    | "busy"
    | "downloadFailed"
    | "verificationFailed"
    | "rolledBack"
    | "confirmationRequired"
    | "failed";
  message?: string;
  updatedAt: number;
}
export interface PairingOfferResult {
  type: "PairingOfferResult";
  link: string;
  expiresAt: number;
}
export interface ListTrustedClientsResult {
  type: "ListTrustedClientsResult";
  clients: TrustedClient[];
}
export interface TrustedClient {
  clientId: string;
  name: string;
  publicKey: string;
  pairedAt: number;
}
export interface ListProjectsResult {
  type: "ListProjectsResult";
  projects: Project[];
}
export interface Project {
  type: "Project";
  kind?: "project" | "scratch";
  id: string;
  deviceId: string;
  name: string;
  icon?: DisplayIcon;
  avatar?: ProjectAvatar;
  /**
   * auto 跟随推荐，initials 固定首字母，其他值来自识别候选。手动头像不带此项。
   */
  avatarSource?: string;
  avatarShape?: ProjectAvatarShape;
  letterColor?: ProjectLetterColor;
  imageBackground?: ProjectImageBackground;
  /**
   * 旧版颜色数据，保留但不显示。
   */
  color?: string;
  path: string;
  group?: SavedGroup;
  /**
   * 对这个项目的所有会话生效的插件。省略时没有。
   */
  pluginIds?: string[];
  repository?: ProjectRepository;
}
export interface AvatarImage {
  type: "image";
  /**
   * 图片内容的 SHA-256，换了图片就会变。Super Agent 的用 ReadAvatar 读取，项目的用 ReadProjectAvatar。
   */
  id: string;
}
export interface SavedGroup {
  /**
   * 跨电脑的同一个分组用同一个 ID。
   */
  id: string;
  name: string;
  /**
   * 这台电脑设定这个名字的时间。各电脑名字不同时取最新的。
   */
  updatedAt: number;
}
export interface ProjectRepository {
  id: string;
  repositoryKey?: string;
  root: string;
  branch?: string;
  worktree: boolean;
}
export interface ListDirectoryResult {
  type: "ListDirectoryResult";
  path: string;
  parent?: string;
  home?: string;
  volumes?: string[];
  directories: DirectoryEntry[];
}
export interface DirectoryEntry {
  name: string;
  path: string;
  isGitRepository: boolean;
}
export interface ProjectPreview {
  type: "ProjectPreview";
  project: Project;
  existing: boolean;
  /**
   * @maxItems 16
   */
  candidates: ProjectAvatarCandidate[];
}
export interface ProjectAvatarCandidate {
  source: string;
  icon?: BuiltinIcon;
  image?: AvatarData;
}
export interface AvatarData {
  type: "AvatarData";
  id: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  data: string;
}
export interface ListRuntimesResult {
  type: "ListRuntimesResult";
  runtimes: Runtime[];
}
export interface QuotaSnapshot {
  windows: QuotaWindow[];
}
export interface QuotaWindow {
  id: string;
  label: string;
  durationMinutes?: number;
  usedRatio?: number;
  remaining?: number;
  unit?: string;
  resetsAt?: number;
  source: "response" | "query";
  updatedAt: number;
}
export interface RuntimeModel {
  id: string;
  label: string;
  optionDescriptors: ModelOptionDescriptor[];
}
export interface SelectOptionDescriptor {
  type: "select";
  id: string;
  label: string;
  /**
   * @minItems 1
   */
  options: [ModelOptionChoice, ...ModelOptionChoice[]];
  defaultValue?: string;
}
export interface ModelOptionChoice {
  id: string;
  label: string;
}
export interface BooleanOptionDescriptor {
  type: "boolean";
  id: string;
  label: string;
  defaultValue?: boolean;
}
export interface RuntimeCapabilities {
  resume: boolean;
  steer: boolean;
  sessionMcp: boolean;
  disableBuiltinTools: boolean;
  nativeRemoteExec: boolean;
  permissionRequest: boolean;
  subSessions: boolean;
  usageReport: boolean;
  quotaReport?: boolean;
  refreshQuota?: boolean;
  checkCliUpdate?: boolean;
  updateCli?: boolean;
  reasoning: boolean;
  plan: boolean;
  planMode: boolean;
  subagents: boolean;
  fork: boolean;
  contextCompaction: boolean;
  imageInput: boolean;
  defaultPermissionMode?: PermissionMode;
  permissionModes: PermissionMode[];
}
export interface RuntimeUpdateInfo {
  type: "RuntimeUpdateInfo";
  runtimeId: string;
  currentVersion: string;
  latestVersion: string;
  canUpdate: boolean;
  method: "native" | "manual";
  instructions?: string;
}
export interface ListSessionsResult {
  type: "ListSessionsResult";
  sessions: Session[];
  /**
   * 跨电脑读取时只给出最近的会话。
   */
  truncated?: boolean;
  /**
   * sessions 里每个会话的活动摘要，协商 sessionActivity 后才有。
   */
  activities?: ActivitySummary[];
}
export interface Session {
  type: "Session";
  id: string;
  projectId: string;
  runtimeId: string;
  title?: string;
  /**
   * 导入的历史 Run。属于它的轮次视为已读，不通知。
   */
  importedRunId?: string;
  titleSource?: "prompt" | "generated" | "user" | "delegation";
  kind: "main" | "subagent";
  readOnly: boolean;
  canDelegate: boolean;
  unattended?: boolean;
  backgroundTasks?: BackgroundTask[];
  /**
   * 原生后台工作仍在运行，缺省为否。
   */
  background?: boolean;
  archived?: boolean;
  /**
   * 是否全局置顶。
   */
  pinned?: boolean;
  pin?: SessionPin;
  /**
   * 稍后提醒的时间，Unix 毫秒。到时间后仍保留，直到取消。
   */
  snoozedUntil?: number;
  /**
   * 用户已读到的 TurnEnded 会话事件序号，缺省时沿用客户端本机记录。
   */
  readSeq?: number;
  group?: SavedGroup;
  remote?: RemoteTarget;
  plugins?: SessionPlugin[];
  superAgentSettings?: SuperAgentSettings;
  /**
   * 这个会话是话题，值为所属 Super Agent 的会话 ID。
   */
  topicOf?: string;
  parentSessionId?: string;
  parentItemId?: string;
  delegatedFrom?: DelegatedFrom;
  partner?: SessionPartner;
  forkedFrom?: ForkedFrom;
  config: SessionConfig;
  workspaceNotices?: WorkspaceNotice[];
  workspaceId?: string;
  workspace?: SessionWorkspace;
  createdAt?: number;
  updatedAt?: number;
}
export interface BackgroundTask {
  id: string;
  kind: "command" | "subagent" | "watch" | "other";
  name: string;
  startedAt: number;
  stoppable: boolean;
  command?: string;
  /**
   * 仅用于远程 Run，关联 ChildStarted.id，由发起端换为 childSessionId。
   */
  childRoute?: string;
  childSessionId?: string;
}
export interface SessionPin {
  scope: PinScope;
  /**
   * 设为这种置顶的时间。
   */
  at: number;
}
export interface SuperAgentSettings {
  agentApproval?: boolean;
  roleInstructions?: string;
  avatar?: Avatar;
}
export interface DelegatedFrom {
  authorizedMode?: DelegationPermissionMode;
  sessionId: string;
  delegationId: string;
  deviceId?: string;
  peerId?: PeerId;
  submitResult?: boolean;
}
/**
 * 派出这个会话时的搭档快照。
 */
export interface SessionPartner {
  id: string;
  name: string;
  instructions?: string;
}
export interface ForkedFrom {
  sessionId: string;
  at: ForkPoint;
  throughSeq: number;
  method: "native" | "replay";
  cache?: ForkCache;
  replayedTokens: number;
  replayBudgetTokens?: number;
}
/**
 * 原生分叉截点内的主线请求时间与缓存时长，仅用于估算。
 */
export interface ForkCache {
  lastRequestAt: number;
  cacheTtlSeconds?: number;
}
export interface WorkspaceNotice {
  path: string;
  reason: "changes" | "unbranched" | "shared" | "unavailable" | "missing";
}
export interface SessionWorkspace {
  path: string;
  branch?: string;
  worktree?: boolean;
}
/**
 * 会话列表和角标用的活动摘要。status 是最近一轮的状态，还没有轮次，或最近一轮是导入的历史时省略。
 */
export interface ActivitySummary {
  sessionId: string;
  status?: ExecutionStatus;
  /**
   * 最近一轮的 TurnEnded 会话事件序号。没有轮次、导入历史或运行中时省略。
   */
  endedSeq?: number;
  /**
   * 本对话派出的任务仍在后台工作。
   */
  delegating?: boolean;
  lastRequestAt?: number;
  cacheTtlSeconds?: number;
  requestModel?: string;
  /**
   * 这个会话里等用户处理的条目数，不含下级会话。
   */
  waitingCount: number;
  /**
   * 与 Session.updatedAt 相同，旧数据没有。
   */
  updatedAt?: number;
  /**
   * Super Agent 等用户决定的事，没有时是正在做什么、最近一条回复的开头或出错原因。单行纯文本。
   */
  text?: string;
}
export interface ListWorktreeBranchesResult {
  type: "ListWorktreeBranchesResult";
  branches: string[];
  current?: string;
}
export interface ListImportableSessionsResult {
  type: "ListImportableSessionsResult";
  sessions: ImportableSession[];
  failedRuntimeIds: string[];
}
export interface ImportableSession {
  runtimeId: string;
  nativeSessionId: string;
  title: string;
  updatedAt: number;
  cwd: string;
  worktree: boolean;
  branch?: string;
}
/**
 * 对 Subscribe 的响应始终带 highWater。
 */
export interface Subscribed {
  type: "Subscribed";
  highWater?: number;
  revision?: number;
  streamId: string;
}
export interface Snapshot {
  type: "Snapshot";
  sessionId: string;
  cursor: number;
  /**
   * 会话最近一次 TurnEnded 的序号。
   */
  lastTurnEndedSeq?: number;
  entities: Entity[];
  items: SessionItem[];
  usage?: UsageUpdated;
  /**
   * 前面还有条目，取更早一页时原样传回。省略表示已到开头。
   */
  before?: string;
  /**
   * 不在 items 这一段里，但未结束或被引用的更早条目。
   */
  outsideItems?: SessionItem[];
  /**
   * 因为单帧上限而截短了内容的条目 ID。
   */
  truncatedItems?: string[];
}
export interface Run {
  type: "Run";
  id: string;
  sessionId: string;
  runtimeId: string;
  peerId?: PeerId;
  nativeSessionId: string;
  status: ExecutionStatus;
  reason?: string;
}
export interface DelegationWorkspace {
  path: string;
  /**
   * @minItems 1
   */
  repositories: [string, ...string[]];
  notice: string;
}
export interface DelegationPermissionRequest {
  harness: string;
  parentMode: DelegationPermissionMode;
  requestedMode: DelegationPermissionMode;
  decision?: DelegationDecision;
}
export interface UserMessageItem {
  type: "userMessage";
  /**
   * 插入本轮的非用户消息。整轮由插件唤醒时仍用 Turn.origin。
   */
  origin?: {
    kind: "plugin" | "delegation" | "session";
    pluginId?: PluginId;
    delegationId?: string;
    sessionId?: string;
    remote?: boolean;
  };
  references?: SessionReferences;
  remoteReferences?: RemoteSessionReferences;
  resourceReferences?: ResourceReferences;
  partners?: PartnerMentions;
  replyFrom?: string;
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  /**
   * @minItems 1
   * @maxItems 20
   */
  attachments?: [Attachment, ...Attachment[]];
  answersTo?: AnswersTo;
  text: string;
}
export interface Attachment {
  id: AttachmentId;
  name: string;
  mimeType: string;
  size: number;
}
/**
 * 这条消息带着一张提问卡的回答。条目的 text 是 daemon 拼成的问答和用户另写的话。
 */
export interface AnswersTo {
  /**
   * questionBatch 条目的 ID。
   */
  itemId: string;
  /**
   * 用户另写的话。省略表示只提交了回答。
   */
  text?: string;
}
export interface AgentMessageItem {
  type: "agentMessage";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  text: string;
}
export interface ReasoningItem {
  type: "reasoning";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  text: string;
}
export interface PlanItem {
  type: "plan";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  text?: string;
  steps: PlanStep[];
}
export interface PlanStep {
  text: string;
  status: ItemStatus;
}
export interface ToolItem {
  type: "tool";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  kind: ToolKind;
  title: string;
  rawInput: JsonValue;
  locations: ToolLocation[];
  /**
   * 原生工具成功读图时记录的文件版本，仅用来防止误读替换后的文件。
   */
  imageVersion?: string;
  content: ToolContent[];
  command?: string;
  cwd?: string;
  output?: string;
  outputTruncated?: boolean;
  exitCode?: number;
}
export interface ToolLocation {
  path: string;
  line?: number;
}
export interface MarkdownContent {
  type: "markdown";
  text: string;
}
export interface DiffContent {
  type: "diff";
  path: string;
  oldText?: string;
  newText?: string;
  hunks: DiffHunk[];
  additions: number;
  deletions: number;
  truncated: boolean;
}
export interface DiffHunk {
  oldStart: number;
  newStart: number;
  oldText: string;
  newText: string;
}
export interface RefContent {
  type: "ref";
  uri: string;
  mimeType: string;
  title: string;
}
export interface PluginActivityItem {
  type: "pluginActivity";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  pluginId: PluginId;
  phase: "turnStarting" | "turnEnding";
  status: "running" | "completed" | "failed" | "cancelled";
  message?: string;
}
export interface DelegationItem {
  type: "delegation";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  delegation: Delegation;
  takenOverBy?: string;
  task: string;
  notification: DelegationNotification;
  receipt?: DelegationReceipt;
  pending?: AttentionRef[];
  reason?: string;
}
export interface DelegationReceipt {
  turnId: string;
  revision: number;
  status: EndStatus;
  text: string;
  partial?: true;
  summary?: ResultSummary;
  permissionMode?: DelegationPermissionMode;
  deliveredToTurnId?: string;
  reason?: string;
}
/**
 * submitted 为 false 时 text 截自最后回复，其余字段省略。
 */
export interface ResultSummary {
  submitted: boolean;
  outcome?: ResultOutcome;
  text: string;
  /**
   * @maxItems 5
   */
  openIssues?:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string];
  decision?: string;
}
export interface AttentionRef {
  deviceId: string;
  sessionId: string;
  itemId: string;
  turnId: string;
  kind: string;
  status: "pending";
  secret?: boolean;
  agentReviewable?: true;
  approval?: RemoteApprovalPreview;
  delegationId?: string;
  rootSessionId?: string;
}
export interface RemoteApprovalPreview {
  prompt: string;
  /**
   * @minItems 1
   */
  options: [ApprovalDecision, ...ApprovalDecision[]];
  tool: {
    title: string;
    kind: ToolKind;
    inputSummary: string;
  };
}
export interface HandoffItem {
  type: "handoff";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  fromSessionId: string;
  sections: ContextSection[];
  estimatedTokens: number;
}
/**
 * 带进新上下文的一部分。omitted 是没有带上的条数，error 表示插件未能提供内容。
 */
export interface ContextSection {
  kind: "plugin" | "userMessages" | "recentMessages" | "compaction" | "tools";
  pluginId?: PluginId;
  count: number;
  omitted: number;
  estimatedTokens: number;
  text: string;
  error?: string;
}
export interface HandoffToItem {
  type: "handoffTo";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  toSessionId: string;
}
export interface ContextRefreshItem {
  type: "contextRefresh";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed" | "failed";
  trigger: "manual" | "auto";
  sections: ContextSection[];
  estimatedTokens: number;
  reason?: string;
}
/**
 * Super Agent 提议的话题，写在主对话里。不等待用户，不算待处理事项。
 */
export interface TopicProposalItem {
  type: "topicProposal";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  /**
   * @minItems 1
   * @maxItems 5
   */
  topics:
    | [ProposedTopic]
    | [ProposedTopic, ProposedTopic]
    | [ProposedTopic, ProposedTopic, ProposedTopic]
    | [ProposedTopic, ProposedTopic, ProposedTopic, ProposedTopic]
    | [ProposedTopic, ProposedTopic, ProposedTopic, ProposedTopic, ProposedTopic];
}
export interface ProposedTopic {
  /**
   * 由 daemon 分配，在条目内唯一。
   */
  id: string;
  title: string;
  message: string;
  toDecide: string;
  /**
   * 开始后的话题会话。省略表示未开始。
   */
  topicSessionId?: string;
  /**
   * 首句明确未发出时可重发，尚未确认送达时不可重发。确认后省略。
   */
  firstMessageStatus?: "failed" | "unconfirmed";
}
/**
 * 话题的一次交回，在话题和主对话里各写一条。
 */
export interface TopicResultItem {
  type: "topicResult";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  topicSessionId: string;
  mainSessionId: string;
  /**
   * 这个话题第几次交回。
   */
  revision: number;
  conclusion: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  evidence?: [string, ...string[]];
  noEvidenceReason?: string;
  /**
   * 旧版本交回的遗留问题，新的交回改用 tasks。
   *
   * @maxItems 5
   */
  openIssues?:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string];
  /**
   * @maxItems 10
   */
  tasks?:
    | []
    | [TopicTask]
    | [TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask]
    | [TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask, TopicTask];
  /**
   * @maxItems 50
   */
  files?: string[];
  /**
   * 话题记录目录的绝对路径。
   */
  recordPath: string;
  /**
   * 只用于主对话的条目，收到这次交回的主对话轮次。
   */
  deliveredToTurnId?: string;
}
export interface ArtifactItem {
  type: "artifact";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  deviceId?: WorkbenchId;
  artifactId: ArtifactId;
  version: number;
  action: "created" | "updated";
  title: string;
  kind: ArtifactKind;
  entry: string;
  fileCount: number;
  totalBytes: number;
}
export interface TodosCreatedItem {
  type: "todosCreated";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  /**
   * @minItems 1
   * @maxItems 50
   */
  todos: [TodoCard, ...TodoCard[]];
}
export interface TodoCard {
  deviceId?: WorkbenchId;
  todoId: WorkbenchId;
  title: string;
  project?: WorkbenchProject;
  quadrant?: TodoQuadrant;
}
export interface TodoCompletedItem {
  type: "todoCompleted";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  todo: TodoCard;
  previousStatus: TodoStatus;
}
export interface NoteSavedItem {
  type: "noteSaved";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  noteId: WorkbenchId;
  title: string;
  projects: NoteProjects;
}
/**
 * 一批互不依赖的决策问题。不阻塞轮次，由用户的下一条消息回答或跳过。
 */
export interface QuestionBatchItem {
  type: "questionBatch";
  id: string;
  turnId: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "pending" | "answered" | "skipped";
  questions: BatchQuestions;
  results?: BatchResults;
}
export interface CompactionItem {
  type: "compaction";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: ItemStatus;
  summary?: string;
  beforeTokens?: number;
  afterTokens?: number;
}
export interface ErrorItem {
  type: "error";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "failed";
  message: string;
  retryable: boolean;
}
export interface NoticeItem {
  type: "notice";
  id: string;
  turnId?: string;
  parentItemId?: string;
  startedAt?: number;
  endedAt?: number;
  status: "completed";
  text: string;
}
/**
 * 选 decision 后 harness 会记住的内容。scope 省略表示原生端没有给出生效范围。
 */
export interface ApprovalGrant {
  decision: "allowSession" | "allowAlways";
  scope?: "session" | "project" | "user";
  rules: ApprovalRule[];
  directories?: string[];
  acceptEdits?: true;
}
/**
 * 以后不再询问的操作。command 是完整命令，commandPrefix 是命令开头，host 是主机名，tool 是原生工具名或原生规则。
 */
export interface ApprovalRule {
  type: "command" | "commandPrefix" | "host" | "tool";
  value: string;
}
/**
 * 用户作答所用的设备，由 daemon 按连接身份填写。deviceId 省略表示该客户端没有绑定所在电脑的 daemon。
 */
export interface AnswerDevice {
  deviceId?: string;
  name: string;
}
export interface QuestionItem {
  type: "question";
  id: string;
  turnId: string;
  parentItemId: string;
  startedAt?: number;
  endedAt?: number;
  status: RequestStatus;
  prompt: string;
  options: QuestionOption[];
  multiSelect: boolean;
  allowFreeText: boolean;
  secret: boolean;
  elicitation?: McpElicitation;
  /**
   * 普通问题可以由用户跳过。缺省时不提供跳过。
   */
  canSkip?: boolean;
  /**
   * 用户已跳过。沿用 expired 状态让旧端也能移除待办。
   */
  skipped?: boolean;
  /**
   * 异步回答尚未确认。pending 等待回执，expired 表示送达不明，密文不留答案。
   */
  submission?: {
    answer?: QuestionAnswer;
  };
  answer?: QuestionAnswer;
  answeredOn?: AnswerDevice;
}
export interface QuestionOption {
  id: string;
  label: string;
  description?: string;
}
export interface McpForm {
  type: "form";
  serverName: string;
  fields: {
    [k: string]: McpFormField;
  };
}
export interface McpFormField {
  kind: "string" | "number" | "integer" | "boolean" | "select" | "multiSelect";
  label: string;
  description?: string;
  required?: boolean;
  /**
   * @minItems 1
   */
  options?: [QuestionOption, ...QuestionOption[]];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
}
export interface McpUrl {
  type: "url";
  serverName: string;
  url: string;
}
export interface UsageUpdated {
  type: "UsageUpdated";
  sessionId: string;
  seq: number;
  runId: string;
  inputTokens: number;
  outputTokens: number;
  contextUsedTokens?: number;
  contextLimitTokens?: number;
  contextReserveTokens?: number;
  contextAutoCompactTokens?: number;
  request?: UsageRequest;
  context?: ContextCategory[];
  costUsd?: number;
  cacheTtlSeconds?: number;
  lastRequestAt?: number;
}
/**
 * 一次模型请求。inputTokens 不含缓存读写。calls 表示 harness 只给出了这几次请求的合计。
 */
export interface UsageRequest {
  at: number;
  model?: string;
  inputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  outputTokens?: number;
  /**
   * 从发出本次模型请求到回复结束的毫秒数，包含等待第一段输出的时间。
   */
  durationMs?: number;
  /**
   * 从发出本次模型请求到收到第一段输出的毫秒数，思考、正文和工具参数都算输出。
   */
  firstTokenMs?: number;
  calls?: number;
  subagent?: boolean;
}
export interface ContextCategory {
  name: string;
  tokens: number;
}
export interface DelegationTree {
  type: "DelegationTree";
  rootSessionId: string;
  rootRuntimeId: string;
  rootDeviceId: string;
  delegations: Delegation[];
  incompleteDevices?: string[];
}
export interface DelegationPage {
  type: "DelegationPage";
  localSessionId?: string;
  items: ({} & {
    type?: "reply";
    revision?: number;
    status?: EndStatus;
    reason?: string;
    text?: string;
    cursor?: string;
    excerpt?: string;
  })[];
  nextCursor?: string;
  note?: string;
}
export interface HistoryPage {
  type: "HistoryPage";
  sessionId: string;
  messages: HistoryMessage[];
  nextCursor?: string;
}
export interface HistoryMessage {
  itemId: string;
  role: "user" | "assistant";
  text: string;
}
export interface HandoffPreview {
  type: "HandoffPreview";
  fromSessionId: string;
  sections: ContextSection[];
  estimatedTokens: number;
}
export interface AttachmentUpload {
  type: "AttachmentUpload";
  received: number;
  attachment?: Attachment;
}
export interface AttachmentData {
  type: "AttachmentData";
  attachment: Attachment;
  offset: number;
  data: string;
}
export interface SessionImageData {
  type: "SessionImageData";
  version: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp" | "image/gif";
  size: number;
  offset: number;
  data: string;
}
export interface ArtifactList {
  type: "ArtifactList";
  artifacts: ArtifactSummary[];
}
export interface TodoList {
  type: "TodoList";
  /**
   * @maxItems 200
   */
  todos: TodoSummary[];
  nextCursor?: string;
}
export interface ResourceGranted {
  type: "ResourceGranted";
  source: ResourceSource;
}
export interface NoteList {
  type: "NoteList";
  /**
   * @maxItems 200
   */
  notes: NoteSummary[];
  nextCursor?: string;
}
export interface NoteSummary {
  id: WorkbenchId;
  title: string;
  kind: NoteKind;
  url?: NoteUrl;
  site?: string;
  author?: string;
  publishedDate?: string;
  summary?: string;
  coverPath?: string;
  imageCount: number;
  totalBytes: number;
  projects: NoteProjects;
  sessions: WorkbenchSessions;
  createdAt: number;
  updatedAt: number;
}
export interface NotePreview {
  type: "NotePreview";
  draftId: WorkbenchId;
  title: string;
  site?: string;
  author?: string;
  publishedDate?: string;
  summary?: string;
  coverPath?: string;
  imageCount: number;
  method: NoteFetchMethod;
}
export interface NoteResult {
  type: "NoteResult";
  note: NoteSummary;
}
export interface SessionInjections {
  type: "SessionInjections";
  contextDetails?: ContextDetails;
  sessionId: string;
  delegationToolsEnabled: boolean;
  /**
   * 委派工具只因用户 @ 搭档而注入，只能派给 @ 过的搭档。为 true 时 delegationToolsEnabled 是 false。
   */
  partnerToolsEnabled?: boolean;
  sessionDelegationTools?: boolean;
  globalDelegationTools?: boolean;
  estimated: true;
  items: Injection[];
  totalEstimatedTokens: number;
}
export interface ContextDetails {
  usedTokens?: number;
  categories?: ContextGroup[];
  /**
   * 可加载的定义估算，不能和实际占用相加。
   */
  definitions?: ContextGroup[];
}
export interface ContextGroup {
  name: string;
  items: ContextCategory[];
  partial?: boolean;
}
export interface Injection {
  kind: string;
  /**
   * 插件注入使用 plugin:<id>。
   */
  source: string;
  name: string;
  estimatedTokens: number;
}
export interface GlobalDelegationTools {
  type: "GlobalDelegationTools";
  enabled: boolean;
  /**
   * 协作需要审批。旧 daemon 不返回，客户端据此隐藏开关。
   */
  requireApproval?: boolean;
}
export interface AgentApproval {
  type: "AgentApproval";
  sessions: boolean;
  superAgent: boolean;
}
export interface AssistSettings {
  type: "AssistSettings";
  title: AssistModel;
  suggestion?: AssistModel;
}
export interface InputSuggestion {
  type: "InputSuggestion";
  text?: string;
}
export interface CommandList {
  type: "CommandList";
  commands: InputCommand[];
  /**
   * Runtime 自己的命令暂时没有列出。
   */
  incomplete?: boolean;
}
export interface InputCommand {
  source: "tenon" | "plugin" | "runtime" | "skill";
  name: string;
  /**
   * 选中后填在消息开头的文字。tenon 命令由客户端执行，省略此项。
   */
  text?: string;
  description?: string;
  argumentHint?: string;
  pluginId?: string;
}
export interface FileMatches {
  type: "FileMatches";
  /**
   * 相对项目目录的文件路径，最相关的在前。
   */
  paths: string[];
}
export interface MessageMatches {
  type: "MessageMatches";
  matches: MessageMatch[];
  /**
   * 全局搜索中已列出且仍有未显示命中的对话。
   */
  moreSessionIds?: string[];
  hasMore: boolean;
}
export interface MessageMatch {
  sessionId: string;
  itemId: string;
  role: "user" | "assistant";
  /**
   * 旧数据没有记录时省略。
   */
  startedAt?: number;
  snippet: string;
  /**
   * 片段内的 UTF-16 起始下标。
   */
  matchStart: number;
  /**
   * 片段内的 UTF-16 结束下标，不含。
   */
  matchEnd: number;
  archived?: boolean;
  projectId?: string;
  title?: string;
}
export interface ProjectRemoved {
  type: "ProjectRemoved";
  /**
   * 负责范围因此缩小的 Super Agent 会话。
   */
  superAgentIds: string[];
}
export interface SessionDeleted {
  type: "SessionDeleted";
  /**
   * 本次一并永久删除的所有本机会话 ID。
   *
   * @minItems 1
   */
  sessionIds: [string, ...string[]];
}
export interface UsageRequestPage {
  type: "UsageRequestPage";
  overview?: SessionUsageOverview;
  requests: UsageRecord[];
  nextCursor?: string;
}
export interface SessionUsageOverview {
  total?: UsageMetrics;
  turn?: UsageMetrics;
  turnId?: string;
  limited: boolean;
}
/**
 * 输入含缓存读写，子 Agent 计入用量。首字取主线可测样本的中位数，速度按主线有效生成时间加权。
 */
export interface UsageMetrics {
  requests: number;
  subagentRequests?: number;
  input: number;
  fresh: number;
  cached?: number;
  output?: number;
  hitRate?: number;
  speed?: number;
  firstTokenMs?: number;
  timedRequests?: number;
  waitRequests?: number;
  partialOutput: boolean;
}
export interface UsageRecord {
  sessionId: string;
  childSessionId?: string;
  /**
   * 原生子 Agent 在主对话中所属的轮次。turnId 仍为它自己的轮次。
   */
  parentTurnId?: string;
  runtimeId: string;
  runId: string;
  turnId?: string;
  /**
   * 这次请求所属 Run 的原生会话 ID，用来对应 harness 自己的记录。
   */
  nativeSessionId?: string;
  /**
   * 会话所属项目的目录，无项目会话省略。
   */
  projectPath?: string;
  request: UsageRequest;
}
export interface UsageSummary {
  type: "UsageSummary";
  groups: UsageGroup[];
}
/**
 * key 是分组所用的会话、Runtime 或模型，harness 未报告模型时省略。
 */
export interface UsageGroup {
  key?: string;
  main: UsageTotals;
  subagents: UsageTotals;
}
export interface UsageTotals {
  requests: number;
  inputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
}
export interface ContextStatus {
  type: "ContextStatus";
  sessionId: string;
  canRefresh: boolean;
  suggestRefresh: boolean;
  autoRefresh: boolean;
  usedTokens?: number;
  limitTokens?: number;
  cacheExpiresAt?: number;
}
/**
 * autoRefreshPercent 为 100 时关闭自动更换。
 */
export interface ContextSettings {
  type: "ContextSettings";
  autoRefreshPercent: number;
}
export interface InstructionSettings {
  type: "InstructionSettings";
  base: boolean;
  questionCards?: boolean;
}
export interface ProxySettings {
  type: "ProxySettings";
  system: boolean;
}
export interface PartnerList {
  type: "PartnerList";
  /**
   * @maxItems 30
   */
  partners: Partner[];
}
export interface PeerIdentity {
  type: "PeerIdentity";
  peerId: PeerId;
  deviceId: string;
  name: string;
}
export interface PeerTarget {
  type: "PeerTarget";
  peerId: PeerId;
  deviceId: string;
  name: string;
  state: "disabled" | "connecting" | "online" | "offline" | "error";
  outboundEnabled: boolean;
  outboundRegistered?: boolean;
  access?: PeerAccess;
  features?: PeerFeatures;
  error?: string;
}
export interface PeerList {
  type: "PeerList";
  peers: PeerTarget[];
}
export interface PeerGrant {
  type: "PeerGrant";
  peerId: PeerId;
  enabled: boolean;
  access: PeerAccess;
  projectOverrides: ProjectGrant[];
  policyRevision: number;
}
export interface DelegationTargets {
  type: "DelegationTargets";
  targets: DelegationTarget[];
  peers?: DelegationPeer[];
}
export interface DelegationTarget {
  peerId: PeerId;
  deviceId: string;
  runtime: Runtime;
  projectId?: string;
  projectName?: string;
  match?: "repository" | "explicit";
  access: PeerAccess;
}
export interface DelegationPeer {
  peerId: PeerId;
  deviceId: string;
  name: string;
  state: "disabled" | "connecting" | "online" | "offline" | "error";
  error?: string;
}
export interface RemoteProjects {
  type: "RemoteProjects";
  computers: RemoteComputer[];
}
export interface RemoteComputer {
  peerId: PeerId;
  name: string;
  state: "disabled" | "connecting" | "online" | "offline" | "error";
  error?: string;
  projects: {
    id: string;
    name: string;
    /**
     * 已选项目当前不能使用的原因。
     */
    unavailable?: "offline" | "removed" | "revoked" | "unsupported";
  }[];
}
export interface PeerGroups {
  type: "PeerGroups";
  /**
   * 各项目所属的项目分组，没有分组的不列。
   */
  projects: GroupedProject[];
  /**
   * 未归档的会话所属的对话分组，每个项目和分组的组合只列一次。
   */
  sessions: GroupedProject[];
  /**
   * 同一仓库各工作树内，相对目录相同的项目算一个，只登记一个的不列。
   */
  repositories?: RepositoryProjects[];
}
export interface GroupedProject {
  projectId: string;
  group: SavedGroup;
}
export interface RepositoryProjects {
  projectIds: string[];
}
export interface PeerBinding {
  type: "PeerBinding";
  peerId: PeerId;
  pairedClientId: string;
}
export interface ResolvedTarget {
  type: "ResolvedTarget";
  targets: DelegationTarget[];
  base?: DelegationBase;
}
export interface RemoteDelegationStatus {
  type: "RemoteDelegationStatus";
  key: RemoteDelegationKey;
  changeSeq: number;
  delegation: Delegation;
  reason?: string;
}
export interface RemoteDelegationSubtree {
  type: "RemoteDelegationSubtree";
  key: RemoteDelegationKey;
  anchor: Delegation;
  delegations: Delegation[];
}
export interface RemoteExecution {
  type: "RemoteExecution";
  peerId: PeerId;
  runtimeId: string;
  enabled: boolean;
}
export interface RemoteRuntimes {
  type: "RemoteRuntimes";
  runtimes: RemoteRuntime[];
}
export interface RemoteRuntime {
  peerId: PeerId;
  /**
   * 这台电脑的名称。
   */
  name: string;
  runtime: Runtime;
  remoteExecution?: boolean;
  remoteExecutionEnabled?: boolean;
  access: PeerAccess;
}
export interface RemoteRun {
  type: "RemoteRun";
  runId: string;
  nativeSessionId: string;
  permissionMode: DelegationPermissionMode;
  /**
   * 归档时关闭 Run 能一并停止后台命令和子会话。
   */
  stoppableBackground?: boolean;
}
export interface PluginPreview {
  type: "PluginPreview";
  manifest: PluginManifest;
  digest: string;
  estimatedTokens: number;
}
export interface PluginManifest {
  id: PluginId;
  name: LocalizedText;
  description?: LocalizedText;
  version: string;
  api: 1;
  entry: string;
  activation?: "onDemand";
  restart?: {
    max: number;
    windowSec: number;
  };
  contributes: PluginContributions;
}
export interface PluginContributions {
  turnHooks?: ("starting" | "ending")[];
  coordinator?: boolean;
  sessionMessages?: boolean;
  contextRefresh?: boolean;
  /**
   * 可以用 host.request 查询本机全部会话的模型请求记录和汇总，不含对话内容。
   */
  usageHistory?: boolean;
  session?: {
    instructions?: string;
    tools?: PluginTool[];
  };
  commands?: PluginCommand[];
  actions?: PluginAction[];
  panels?: PluginPanel[];
  cards?: PluginCard[];
  pages?: PluginPage[];
  openers?: PluginOpener[];
}
export interface PluginCommand {
  name: string;
  description: string;
  argumentHint?: string;
  prompt: string;
}
export interface PluginAction {
  id: string;
  title: LocalizedText;
  confirm?: LocalizedText1;
  item?: boolean;
  fields: PluginActionField[];
}
export interface PluginPanel {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
  kind: "native" | "web";
  entry?: PluginWebEntry;
  multiple?: boolean;
  requires?: "project" | "session";
}
export interface PluginCard {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
}
export interface PluginPage {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
  kind: "native" | "web";
  entry?: PluginWebEntry;
}
export interface PluginOpener {
  /**
   * @minItems 1
   */
  accepts: ["file" | "diff" | "url", ...("file" | "diff" | "url")[]];
  panel: PluginViewId;
}
export interface PluginInfo {
  type: "PluginInfo";
  builtin?: boolean;
  autoBind?: boolean;
  manifest: PluginManifest;
  enabled: boolean;
  status: "disabled" | "idle" | "starting" | "running" | "failed";
  estimatedTokens?: number;
  error?: string;
}
export interface PluginList {
  type: "PluginList";
  plugins: PluginInfo[];
}
export interface PluginView {
  type: "PluginView";
  pluginId: PluginId;
  viewId: PluginViewId;
  content: PluginViewContent;
}
export interface PluginListView {
  type: "list";
  items: PluginViewItem[];
  groups?: PluginViewGroup[];
  badge?: string;
  empty?: LocalizedText;
  actions?: string[];
}
export interface PluginViewItem {
  id: string;
  title: LocalizedText;
  detail?: LocalizedText;
  icon?: PluginIcon;
  tone?: "waiting" | "running" | "success" | "error";
  group?: string;
  status?: LocalizedText;
  place?: PluginItemPlace;
  updatedAt?: number;
  link?: PluginLink;
  actions?: string[];
}
/**
 * 一项工作在哪里进行，客户端换成电脑、项目和 Agent 的名称。省略 peerId 表示提供视图的电脑。
 */
export interface PluginItemPlace {
  peerId?: PeerId;
  sessionId?: string;
  projectId?: string;
  runtimeId?: string;
}
export interface PluginSessionLink {
  type: "session";
  itemId?: string;
  sessionId: string;
  peerId?: PeerId;
}
export interface PluginFileLink {
  type: "file";
  path: string;
  line?: number;
}
export interface PluginArtifactFileLink {
  type: "artifactFile";
  path: string;
  projectId?: string;
}
export interface PluginDiffLink {
  type: "diff";
  path: string;
}
export interface PluginUrlLink {
  type: "url";
  url: string;
}
/**
 * 定位 ListUsageRequests 返回的记录。sessionId 和 runId 取自 UsageRecord，at 取自该记录的 request.at。
 */
export interface PluginRequestLink {
  type: "request";
  sessionId: string;
  runId: string;
  at: number;
}
export interface PluginViewGroup {
  id: string;
  title: LocalizedText;
  empty?: LocalizedText;
  collapsed?: boolean;
}
export interface PluginDetailView {
  type: "detail";
  text?: LocalizedText;
  fields: PluginViewField[];
  actions?: string[];
}
export interface PluginViewField {
  label: LocalizedText;
  value: LocalizedText;
  link?: PluginLink;
}
export interface PluginFormView {
  type: "form";
  text?: LocalizedText;
  actionId: string;
  values?: PluginActionValues;
}
export interface PluginAsset {
  type: "PluginAsset";
  path: string;
  offset: number;
  size: number;
  data: string;
}
export interface PluginPanelOpened {
  type: "PluginPanelOpened";
  streamId: string;
  context: PluginContext;
}
/**
 * 由宿主根据任务或项目填写。cwd 是任务实际使用的目录，委派任务可能是独立 worktree。
 */
export interface PluginContext {
  sessionId?: string;
  projectId?: string;
  projectRoot?: string;
  cwd?: string;
  locale?: "zh" | "en";
  /**
   * 插件所在的电脑。local 表示发起请求的客户端就在这台电脑上，已配对的客户端为 false。
   */
  computer?: {
    name: string;
    local: boolean;
  };
}
export interface PluginActionResult {
  type: "PluginActionResult";
  text: string;
}
export interface PluginToolResult {
  type: "PluginToolResult";
  text: string;
}
export interface Error {
  type: "Error";
  requestId: string;
  error: ProtocolError;
}
export interface UnsupportedCapability {
  type: "UnsupportedCapability";
  runtimeId: string;
  capability: Capability;
  permissionMode?: PermissionMode;
  message?: string;
}
export interface CommandError1 {
  type: "CommandError";
  code: string;
  message: string;
  /**
   * 造成这次拒绝的会话。
   */
  sessionId?: string;
}
export interface Cancel {
  type: "Cancel";
  requestId: string;
}
export interface DeviceUpdated {
  type: "DeviceUpdated";
  device: Device;
}
/**
 * 搭档有变化，客户端整体替换这台电脑的列表。
 */
export interface PartnersUpdated {
  type: "PartnersUpdated";
  /**
   * @maxItems 30
   */
  partners: Partner[];
}
export interface ArtifactUpdated {
  type: "ArtifactUpdated";
  artifactId: ArtifactId;
  artifact?: ArtifactSummary;
}
export interface TodoUpdated {
  type: "TodoUpdated";
  todoId: WorkbenchId;
  todo?: TodoSummary;
}
export interface NoteUpdated {
  type: "NoteUpdated";
  noteId: WorkbenchId;
  note?: NoteSummary;
}
/**
 * 主机当前的全部地址和 relay。客户端整体替换已保存的内容，两者都为空时不替换。
 */
export interface HostRoutes {
  type: "HostRoutes";
  addresses: string[];
  assist?: HostAssist;
  /**
   * 已由电脑识别、属于 addresses 的 Tailscale 地址。仅供显示与单独测试，不能代替身份验证。
   */
  tailscaleAddress?: string;
  relay?: HostRelay1;
}
/**
 * 此配对专用的官方直连信令路由。服务地址固定，不能用它建立数据中继或首次配对。
 */
export interface HostAssist {
  routeId: string;
  stunAddress?: string;
}
/**
 * url 和 routeId 与配对链接的 relay 和 route 含义相同。stunAddress 是 relay 的公网 IPv4，供两端做 STUN，省略时用 relay 主机名。routeId 不写进日志。
 */
export interface HostRelay1 {
  url: string;
  routeId: string;
  stunAddress?: string;
}
export interface RuntimeUpdated {
  type: "RuntimeUpdated";
  runtime: Runtime;
}
export interface ListChanged {
  type: "ListChanged";
  list: "projects" | "sessions" | "remoteRuntimes";
}
/**
 * 会话已被永久删除，客户端应立即清理本地缓存并退出正打开的对应会话。仅向协商 sessionDeletion 的连接推送。
 */
export interface SessionsDeleted {
  type: "SessionsDeleted";
  /**
   * @minItems 1
   */
  sessionIds: [string, ...string[]];
}
export interface ActivityUpdated {
  type: "ActivityUpdated";
  activity: ActivitySummary;
  notices?: ActivityNotice[];
}
/**
 * 本次连接中新到的待办或轮次结果。itemId 只在有新待办时给出。
 */
export interface ActivityNotice {
  seq: number;
  itemId?: string;
}
export interface StreamData {
  type: "StreamData";
  streamId: string;
  event: SessionEvent;
}
export interface SessionCreated {
  type: "SessionCreated";
  sessionId: string;
  seq: number;
  session: Session;
}
export interface SessionUpdated {
  type: "SessionUpdated";
  sessionId: string;
  seq: number;
  session: Session;
}
export interface UnattendedChanged {
  type: "UnattendedChanged";
  sessionId: string;
  seq: number;
  enabled: boolean;
}
export interface RunStarted {
  type: "RunStarted";
  sessionId: string;
  seq: number;
  run: Run;
}
export interface RunEnded {
  type: "RunEnded";
  sessionId: string;
  seq: number;
  runId: string;
  status: EndStatus;
  reason?: string;
}
export interface TurnStarted {
  type: "TurnStarted";
  sessionId: string;
  seq: number;
  turn: Turn;
}
export interface TurnEnded {
  type: "TurnEnded";
  sessionId: string;
  seq: number;
  turnId: string;
  status: EndStatus;
  error?: TurnError;
  reason?: string;
  endedAt?: number;
}
export interface ItemAdded {
  type: "ItemAdded";
  sessionId: string;
  seq: number;
  item: SessionItem;
}
export interface ItemUpdated {
  type: "ItemUpdated";
  sessionId: string;
  seq: number;
  item: SessionItem;
}
export interface ItemDelta {
  type: "ItemDelta";
  sessionId: string;
  seq: number;
  itemId: string;
  field: "text" | "output" | "task" | "result";
  delta: string;
  outputOmitted?: true;
  endStatus?: EndStatus;
  exitCode?: number;
  endedAt?: number;
}
export interface SnapshotRequired {
  type: "SnapshotRequired";
  sessionId: string;
  seq: number;
}
export interface UnknownEvent {
  type: "unknown-event";
  sessionId: string;
  seq: number;
  originalType: string;
}
export interface StreamEnd {
  type: "StreamEnd";
  streamId: string;
  reason?: string;
}
export interface Credit {
  type: "Credit";
  streamId: string;
  credit: number;
}
/**
 * 客户端定时发送，协商 heartbeat 后才能用。
 */
export interface Ping {
  type: "Ping";
}
/**
 * daemon 对 Ping 的回应。
 */
export interface Pong {
  type: "Pong";
}
export interface RemoteHostCall {
  type: "RemoteHostCall";
  runId: string;
  callId: string;
  input: RemoteHostInput;
}
export interface HostRead {
  type: "read";
  path: string;
  /**
   * 图片和 PDF 按 base64 分块返回，缺省为 UTF-8 文本。
   */
  encoding?: "base64";
}
/**
 * 返回 A 上解析符号链接后的绝对路径，用于判断是否在项目内。路径可以还不存在。
 */
export interface HostResolve {
  type: "resolve";
  path: string;
}
export interface HostWrite {
  type: "write";
  path: string;
  text: string;
  offset: number;
  last: boolean;
  /**
   * 原文件字节的 SHA-256，缺省表示预期文件不存在。A 在写入前核对，不一致时返回 error，不写入。
   */
  expected?: string;
}
export interface HostGlob {
  type: "glob";
  pattern: string;
  path?: string;
}
export interface HostGrep {
  type: "grep";
  pattern: string;
  path?: string;
  glob?: string;
  ignoreCase?: boolean;
  /**
   * 只列文件，或按文件计数。缺省返回匹配行。
   */
  output?: "files" | "count";
  fileType?: string;
  before?: number;
  after?: number;
  onlyMatching?: boolean;
  multiline?: boolean;
}
export interface HostExec {
  type: "exec";
  command: string;
  timeoutMs?: number;
}
export interface HostProcess {
  type: "process";
}
export interface HostStdin {
  type: "stdin";
  text: string;
}
export interface HostCancel {
  type: "cancel";
}
export interface HostProject {
  type: "project";
  /**
   * @maxItems 128
   */
  rules: string[];
  /**
   * 与 rules 相同，但解析符号链接后不在项目目录内的文件省略。用于规则里的引用。
   *
   * @maxItems 128
   */
  inside?: string[];
  /**
   * @maxItems 128
   */
  skillDirs: string[];
}
export interface ResourceCall {
  type: "ResourceCall";
  callId: string;
  input: UseResource;
}
export interface PeerUpdated {
  type: "PeerUpdated";
  peer: PeerTarget;
}
export interface PeerStreamData {
  type: "PeerStreamData";
  streamId: string;
  event: PeerEvent;
}
export interface RemoteReceipt {
  type: "RemoteReceipt";
  key: RemoteDelegationKey;
  changeSeq: number;
  revision: number;
  turnId: string;
  receipt?: DelegationReceipt;
  delta?: ItemDelta;
}
export interface RemoteTreeChanged {
  type: "RemoteTreeChanged";
  key: RemoteDelegationKey;
  changeSeq: number;
}
export interface RemoteRunEvent {
  type: "RemoteRunEvent";
  runId: string;
  turnId: string;
  route?: string;
  data: RemoteRunData;
}
export interface RemoteItemAdded {
  type: "ItemAdded";
  item: RemoteItem;
}
export interface RemoteItemUpdated {
  type: "ItemUpdated";
  item: RemoteItem;
}
export interface RemoteItemDelta {
  type: "ItemDelta";
  itemId: string;
  field: "text" | "output" | "task" | "result";
  delta: string;
  endStatus?: EndStatus;
  exitCode?: number;
}
/**
 * 超帧输出的 data JSON，按流连续发送，最后一段到达后还原并校验。
 */
export interface RemoteOutputChunk {
  type: "OutputChunk";
  text: string;
  last: boolean;
}
export interface RemoteUsageUpdated {
  type: "UsageUpdated";
  inputTokens: number;
  outputTokens: number;
  contextUsedTokens?: number;
  contextLimitTokens?: number;
  contextReserveTokens?: number;
  contextAutoCompactTokens?: number;
  request?: UsageRequest;
  context?: ContextCategory[];
  costUsd?: number;
  cacheTtlSeconds?: number;
}
export interface RemoteTurnEnded {
  type: "TurnEnded";
  status: EndStatus;
  error?: TurnError;
  finalText?: string;
  reason?: string;
}
export interface RemoteChildStarted {
  type: "ChildStarted";
  agentName?: string;
  id: string;
  nativeSessionId?: string;
  task?: string;
  watch?: boolean;
}
export interface RemoteChildEnded {
  type: "ChildEnded";
  agentName?: string;
  durationMs?: number;
  id: string;
  status: EndStatus;
  task?: string;
  result?: string;
  reason?: string;
}
export interface RemoteInputAccepted {
  type: "InputAccepted";
  accepted: boolean;
  /**
   * 有值时只确认对应插话入队，缺省时确认首条输入。
   */
  steerId?: string;
}
export interface RemotePlanModeExited {
  type: "PlanModeExited";
  permissionMode?: PermissionMode;
}
/**
 * 轮次结束后仍在运行的命令。首次出现时登记，再次出现时带实际结果，可以晚于 TurnEnded。
 */
export interface RemoteBackgroundTool {
  type: "BackgroundTool";
  item: ToolItem;
}
export interface RemoteBackgroundChanged {
  type: "BackgroundChanged";
  running: boolean;
  tasks?: BackgroundTask[];
}
/**
 * 该轮结束后原生端自己开始续写，等 A 用带 continues 的 send 开新一轮。
 */
export interface RemoteContinued {
  type: "Continued";
  text: string;
}
export interface RemoteCallbackCancelled {
  type: "CallbackCancelled";
  callbackId: string;
}
export interface RemoteCallback {
  type: "Callback";
  answerDelivery?: "collect" | "steer";
  request: ApprovalItem | QuestionItem | RemoteToolCall;
  tool?: ToolItem;
  plan?: PlanItem;
  synthetic?: boolean;
}
export interface RemoteToolCall {
  type: "toolCall";
  id: string;
  name: string;
  arguments: PluginToolArguments;
}
export interface PluginUpdated {
  type: "PluginUpdated";
  pluginId: PluginId;
  plugin?: PluginInfo;
}
export interface PluginViewChanged {
  type: "PluginViewChanged";
  pluginId: PluginId;
  viewId: PluginViewId;
  sessionId?: string;
  projectId?: string;
}
export interface PluginPanelData {
  type: "PluginPanelData";
  streamId: string;
  payload: JsonValue;
}
