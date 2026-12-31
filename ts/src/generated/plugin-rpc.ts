// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type PluginRpcMessage = PluginRpcRequest | PluginRpcNotification | PluginRpcSuccess | PluginRpcFailure;
export type PluginRpcRequest =
  | Initialize
  | Shutdown
  | SessionBound
  | TurnStarting
  | TurnEnding
  | ToolCall
  | ContextCollect
  | ActionInvoke
  | ViewGet
  | PanelOpen
  | HostPanelMessage
  | HostClosePanel
  | HostRequest
  | HostSendMessage;
export type PluginRpcId = string | number;
export type EndStatus = "completed" | "cancelled" | "failed";
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | {
      [k: string]: JsonValue;
    };
export type PluginViewId = string;
export type PluginRpcNotification =
  Progress | ViewChanged | PanelMessage | PanelClose | KeepAlive | Log | CancelRequest;
export type PluginRpcResult =
  | null
  | ViewGetResult
  | ContextCollectResult
  | PluginToolResult
  | PluginActionResult
  | Snapshot
  | DelegationTree
  | UsageRequestPage
  | UsageSummary
  | StreamData;
export type PluginViewContent = PluginListView | PluginDetailView | PluginFormView;
export type LocalizedText =
  | string
  | {
      zh: string;
      en: string;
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
export type PeerId = string;
export type PluginLink =
  PluginSessionLink | PluginFileLink | PluginArtifactFileLink | PluginDiffLink | PluginUrlLink | PluginRequestLink;
export type Entity = Device | Project | Runtime | Session | Run | Turn | Delegation;
export type DisplayIcon = EmojiIcon | BuiltinIcon;
/**
 * 文字或图片头像，与 icon 不会同时存在。
 */
export type ProjectAvatar = TextAvatar | AvatarImage;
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
export type PermissionMode = "approval-required" | "auto-accept-edits" | "auto" | "full-access";
export type PinScope = "global" | "device" | "project";
export type PluginId = string;
export type Avatar = BuiltinIcon | AvatarImage;
export type DelegationPermissionMode =
  "approval-required" | "auto-accept-edits" | "auto" | "full-access" | "runtime-default";
export type ExecutionStatus = "running" | "completed" | "failed" | "cancelled";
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
/**
 * 用户在这条消息里 @ 的本机搭档。
 *
 * @minItems 1
 */
export type PartnerMentions = [PartnerRef, ...PartnerRef[]];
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
export type DelegationDecision = "allowOnce" | "allowSession" | "deny";
export type DelegationState =
  "queued" | "accepted" | "running" | "awaiting_input" | "reported" | "completed" | "failed" | "cancelled" | "unknown";
export type DelegationBase = Branch | Commit;
export type CommitId = string;
/**
 * 授权只有开关，新版恒为 full。其余两档只会来自旧版 daemon。
 */
export type PeerAccess = "read-only" | "collaborate" | "full";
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
export type AttachmentId = string;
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
export type DelegationNotification = "after_turn" | "steer" | "none";
export type ResultOutcome = "done" | "partial" | "blocked";
export type ApprovalDecision = "allowOnce" | "allowSession" | "allowAlways" | "deny" | "cancel";
export type ArtifactId = string;
export type ArtifactKind = "html" | "canvas";
export type TodoQuadrant = "importantUrgent" | "importantNotUrgent" | "notImportantUrgent" | "notImportantNotUrgent";
export type TodoStatus = "pending" | "inProgress" | "completed";
/**
 * @maxItems 64
 */
export type NoteProjects = WorkbenchProject[];
/**
 * @minItems 1
 * @maxItems 4
 */
export type BatchQuestions =
  | [BatchQuestion]
  | [BatchQuestion, BatchQuestion]
  | [BatchQuestion, BatchQuestion, BatchQuestion]
  | [BatchQuestion, BatchQuestion, BatchQuestion, BatchQuestion];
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
export type McpFormValue = string | number | boolean | string[];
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

export interface Initialize {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "initialize";
  params: {
    api: 1;
    dataDir: string;
  };
}
export interface Shutdown {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "shutdown";
  params: {};
}
export interface SessionBound {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "session.bound";
  params: {
    sessionId: string;
    /**
     * 通知协调插件只读话题时，值为所属主对话的会话 ID。
     */
    topicOf?: string;
    projectRoot: string;
  };
}
export interface TurnStarting {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "turn.starting";
  params: {
    sessionId: string;
    turnId: string;
  };
}
export interface TurnEnding {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "turn.ending";
  params: {
    sessionId: string;
    turnId: string;
    status: EndStatus;
  };
}
export interface ToolCall {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "tool.call";
  params: {
    sessionId: string;
    projectRoot: string;
    scope?: PluginScope;
    name: string;
    arguments: PluginToolArguments;
  };
}
export interface PluginScope {
  projectId: string;
  projectIds: string[];
  coordinator: boolean;
  /**
   * 只允许读取。话题读取主对话的内容时为 true。
   */
  readOnly?: boolean;
}
export interface PluginToolArguments {
  [k: string]: JsonValue;
}
/**
 * 会话更换上下文前，请插件提供要带进新上下文的内容。宿主按 maxTokens 截取。
 */
export interface ContextCollect {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "context.collect";
  params: {
    sessionId: string;
    scope?: PluginScope;
    maxTokens: number;
  };
}
export interface ActionInvoke {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "action.invoke";
  params: {
    actionId: string;
    viewId?: PluginViewId;
    itemId?: string;
    context: PluginContext;
    values: PluginActionValues;
  };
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
export interface PluginActionValues {
  [k: string]: string | boolean;
}
export interface ViewGet {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "view.get";
  params: {
    viewId: PluginViewId;
    context: PluginContext;
  };
}
export interface PanelOpen {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "panel.open";
  params: {
    streamId: string;
    viewId: PluginViewId;
    context: PluginContext;
    state?: JsonValue;
  };
}
export interface HostPanelMessage {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "host.panelMessage";
  params: {
    streamId: string;
    payload: JsonValue;
  };
}
export interface HostClosePanel {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "host.closePanel";
  params: {
    streamId: string;
    reason?: string;
  };
}
/**
 * 只读访问绑定会话及其委派树。Subscribe 从 cursor 等待一帧 StreamData。用量查询须声明 usageHistory，范围是本机全部会话。
 */
export interface HostRequest {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "host.request";
  params: {
    command: Subscribe | GetSnapshot | GetDelegationTree | ListUsageRequests | SummarizeUsage;
  };
}
export interface Subscribe {
  type: "Subscribe";
  sessionId: string;
  cursor: number;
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
export interface GetDelegationTree {
  type: "GetDelegationTree";
  sessionId: string;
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
 * 宿主核对 sessionMessages 权限，只能发给当前插件直接绑定的会话。unknownDelegationId 指明在提醒哪条状态不明的直属委派，同一 revision 只送一次，送达前状态已恢复则作废。
 */
export interface HostSendMessage {
  jsonrpc: "2.0";
  id: PluginRpcId;
  method: "host.sendMessage";
  params: {
    sessionId: string;
    text: string;
    unknownDelegationId?: string;
  };
}
export interface Progress {
  jsonrpc: "2.0";
  method: "progress";
  params: {
    id: PluginRpcId;
    message: string;
  };
}
export interface ViewChanged {
  jsonrpc: "2.0";
  method: "view.changed";
  params: {
    viewId?: PluginViewId;
    sessionId?: string;
  };
}
export interface PanelMessage {
  jsonrpc: "2.0";
  method: "panel.message";
  params: {
    streamId: string;
    payload: JsonValue;
  };
}
export interface PanelClose {
  jsonrpc: "2.0";
  method: "panel.close";
  params: {
    streamId: string;
    reason: "closed" | "detached";
  };
}
export interface KeepAlive {
  jsonrpc: "2.0";
  method: "keepAlive";
  params: {
    active: boolean;
    busy?: boolean;
  };
}
export interface Log {
  jsonrpc: "2.0";
  method: "log";
  params: {
    level: "debug" | "info" | "warn" | "error";
    message: string;
  };
}
export interface CancelRequest {
  jsonrpc: "2.0";
  method: "$/cancelRequest";
  params: {
    id: PluginRpcId;
  };
}
export interface PluginRpcSuccess {
  jsonrpc: "2.0";
  id: PluginRpcId;
  result: PluginRpcResult;
}
export interface ViewGetResult {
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
/**
 * entries 按重要程度排列，截取时先丢后面的。more 用英文说明怎样读到没带上的内容。
 */
export interface ContextCollectResult {
  title: string;
  entries: string[];
  omitted: number;
  more: string;
}
export interface PluginToolResult {
  type: "PluginToolResult";
  text: string;
}
export interface PluginActionResult {
  type: "PluginActionResult";
  text: string;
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
export interface TextAvatar {
  type: "text";
  /**
   * 最多两个字，按 grapheme 计，不能全为空白，由 daemon 检查。
   */
  text: string;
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
export interface ForkPoint {
  kind: "turn" | "item";
  id: string;
}
/**
 * 原生分叉截点内的主线请求时间与缓存时长，仅用于估算。
 */
export interface ForkCache {
  lastRequestAt: number;
  cacheTtlSeconds?: number;
}
export interface SessionConfig {
  modelId?: string;
  options?: {
    [k: string]: string | boolean;
  };
  permissionMode?: PermissionMode;
  planMode?: boolean;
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
export interface ResourceReference {
  pluginId: string;
  kind: string;
  id: string;
  title: string;
  source?: ResourceSource;
  /**
   * 从工作台直接带入的独立卡片，不在正文中匹配同名文字。
   */
  card?: boolean;
  /**
   * 仅工作台待办可传 true，表示开始做。
   */
  start?: boolean;
}
export interface ResourceSource {
  deviceId: WorkbenchId;
  name: string;
}
/**
 * 派活或 @ 时的搭档。之后改名或删除，这里不变。
 */
export interface PartnerRef {
  id: string;
  name: string;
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
export interface Group {
  /**
   * 新建分组时生成，用 UUID。
   */
  id: string;
  name: string;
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
  referenceTitles?: ReferenceTitles;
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
/**
 * 本机对话 ID 对应的原始引用标题。仅用于显示和解释正文，引用与授权仍以 references 为准。
 */
export interface ReferenceTitles {
  [k: string]: string;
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
export interface WorkbenchProject {
  deviceId: string;
  projectId: string;
  name: string;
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
export interface QuestionAnswer {
  selected: string[];
  text: string;
  mcpContent?: {
    [k: string]: McpFormValue;
  };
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
export interface PluginRpcFailure {
  jsonrpc: "2.0";
  id: PluginRpcId | null;
  error: {
    code: number;
    message: string;
  };
}
