// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type Message =
  Hello | Welcome | Reject | Request | Response | Error | Cancel | RuntimeUpdated | StreamData | StreamEnd | Credit;
export type Command =
  | GetLanStatus
  | CreatePairingOffer
  | ListTrustedClients
  | RevokeTrustedClient
  | ListProjects
  | ListRuntimes
  | RefreshRuntime
  | RefreshQuota
  | CheckRuntimeUpdate
  | UpdateRuntime
  | CreateSession
  | ForkSession
  | SetUnattended
  | ListSessions
  | SendTurn
  | SteerTurn
  | CancelTurn
  | CancelSession
  | DecideApproval
  | AnswerQuestion
  | Handoff
  | ReadHistory
  | Subscribe
  | Unsubscribe
  | GetSnapshot
  | Delegate
  | CancelDelegation
  | GetDelegationTree
  | SetDelegationTools
  | GetGlobalDelegationTools
  | SetGlobalDelegationTools
  | GetSessionInjections;
export type PermissionMode = "approval-required" | "auto-accept-edits" | "auto" | "full-access";
export type ApprovalDecision = "allowOnce" | "allowSession" | "allowAlways" | "deny" | "cancel";
export type McpFormValue = string | number | boolean | string[];
export type DelegationNotification = "after_turn" | "steer" | "none";
export type CommandResult =
  | LanStatus
  | PairingOfferResult
  | ListTrustedClientsResult
  | ListProjectsResult
  | ListRuntimesResult
  | Runtime
  | RuntimeUpdateInfo
  | ListSessionsResult
  | Subscribed
  | Snapshot
  | Delegation
  | DelegationTree
  | HistoryPage
  | SessionInjections
  | GlobalDelegationTools
  | Ok
  | Session
  | Turn;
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
  capabilities: RuntimeCapabilities;
};
export type ModelOptionDescriptor = SelectOptionDescriptor | BooleanOptionDescriptor;
export type Entity = Device | Project | Runtime | Session | Run | Turn | Delegation;
export type ExecutionStatus = "running" | "completed" | "failed" | "cancelled";
export type Delegation = {
  type: "Delegation";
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
};
export type DelegationState =
  "queued" | "accepted" | "running" | "awaiting_input" | "reported" | "completed" | "failed" | "cancelled" | "unknown";
export type DelegationPermissionMode =
  "approval-required" | "auto-accept-edits" | "auto" | "full-access" | "runtime-default";
export type SessionItem =
  | UserMessageItem
  | AgentMessageItem
  | ReasoningItem
  | PlanItem
  | ToolItem
  | SubagentItem
  | DelegationItem
  | HandoffItem
  | CompactionItem
  | ErrorItem
  | NoticeItem
  | ApprovalItem
  | QuestionItem;
export type ItemStatus = "pending" | "running" | "completed" | "failed" | "cancelled";
export type ToolKind =
  "read" | "edit" | "delete" | "move" | "search" | "execute" | "think" | "fetch" | "switch_mode" | "other";
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | {
      [k: string]: JsonValue;
    };
export type ToolContent = MarkdownContent | DiffContent | RefContent;
export type EndStatus = "completed" | "cancelled" | "failed";
export type ApprovalItem = {
  type: "approval";
  id: string;
  turnId: string;
  parentItemId: string;
  status: RequestStatus;
  prompt: string;
  /**
   * @minItems 1
   */
  options: [ApprovalDecision, ...ApprovalDecision[]];
  decision?: ApprovalDecision;
  decidedBy?: "user" | "unattended";
  mcpServerName?: string;
};
export type RequestStatus = "pending" | "answered" | "expired";
export type McpElicitation = McpForm | McpUrl;
export type ProtocolError = UnsupportedCapability | CommandError;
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

export interface Hello {
  type: "Hello";
  mcp?: McpContext;
  versions: VersionRange;
}
export interface McpContext {
  sessionId: string;
  runId?: string;
}
export interface VersionRange {
  min: number;
  max: number;
}
export interface Welcome {
  type: "Welcome";
  versions: VersionRange;
  version: number;
  device?: Device;
}
export interface Device {
  type: "Device";
  id: string;
  name: string;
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
export interface GetLanStatus {
  type: "GetLanStatus";
}
export interface CreatePairingOffer {
  type: "CreatePairingOffer";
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
}
export interface ListRuntimes {
  type: "ListRuntimes";
  subscribe?: boolean;
}
export interface RefreshRuntime {
  type: "RefreshRuntime";
  runtimeId: string;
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
export interface CreateSession {
  type: "CreateSession";
  projectId?: string;
  runtimeId: string;
  canDelegate?: boolean;
  delegationTools?: boolean;
  unattended?: boolean;
  title?: string;
  config?: SessionConfig;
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
export interface SetUnattended {
  type: "SetUnattended";
  sessionId: string;
  enabled: boolean;
}
export interface ListSessions {
  type: "ListSessions";
  projectId?: string;
}
export interface SendTurn {
  type: "SendTurn";
  sessionId: string;
  text: string;
  config?: SessionConfig;
}
export interface SteerTurn {
  type: "SteerTurn";
  sessionId: string;
  turnId: string;
  text: string;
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
export interface Handoff {
  type: "Handoff";
  sessionId: string;
  toRuntimeId: string;
  replayBudgetTokens?: number;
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
}
export interface Delegate {
  type: "Delegate";
  sessionId: string;
  delegationId: string;
  targetRuntimeId: string;
  canDelegate: boolean;
  targetDeviceId?: string;
  projectId?: string;
  task: string;
  config?: SessionConfig;
  notification?: DelegationNotification;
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
}
export interface GetSessionInjections {
  type: "GetSessionInjections";
  sessionId: string;
}
export interface Response {
  type: "Response";
  requestId: string;
  result: CommandResult;
}
export interface LanStatus {
  type: "LanStatus";
  enabled: boolean;
  port: number;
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
  path: string;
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
}
export interface Session {
  type: "Session";
  id: string;
  projectId: string;
  runtimeId: string;
  title?: string;
  kind: "main" | "subagent";
  readOnly: boolean;
  canDelegate: boolean;
  unattended?: boolean;
  parentSessionId?: string;
  parentItemId?: string;
  delegatedFrom?: DelegatedFrom;
  forkedFrom?: ForkedFrom;
  config: SessionConfig;
}
export interface DelegatedFrom {
  sessionId: string;
  delegationId: string;
  deviceId?: string;
}
export interface ForkedFrom {
  sessionId: string;
  at: ForkPoint;
  throughSeq: number;
  method: "native" | "replay";
  replayedTokens: number;
  replayBudgetTokens?: number;
}
export interface Subscribed {
  type: "Subscribed";
  highWater?: number;
  streamId: string;
}
export interface Snapshot {
  type: "Snapshot";
  sessionId: string;
  cursor: number;
  entities: Entity[];
  items: SessionItem[];
  usage?: UsageUpdated;
}
export interface Run {
  type: "Run";
  id: string;
  sessionId: string;
  runtimeId: string;
  nativeSessionId: string;
  status: ExecutionStatus;
  reason?: string;
}
export interface Turn {
  type: "Turn";
  id: string;
  runId: string;
  text: string;
  config: SessionConfig;
  status: ExecutionStatus;
  error?: TurnError;
  reason?: string;
}
export interface TurnError {
  kind:
    | "quota_exhausted"
    | "rate_limited"
    | "authentication_failed"
    | "model_not_found"
    | "overloaded"
    | "transport"
    | "other";
  retryAt?: number;
}
export interface UserMessageItem {
  type: "userMessage";
  id: string;
  turnId: string;
  parentItemId?: string;
  status: "completed";
  text: string;
}
export interface AgentMessageItem {
  type: "agentMessage";
  id: string;
  turnId: string;
  parentItemId?: string;
  status: ItemStatus;
  text: string;
}
export interface ReasoningItem {
  type: "reasoning";
  id: string;
  turnId: string;
  parentItemId?: string;
  status: ItemStatus;
  text: string;
}
export interface PlanItem {
  type: "plan";
  id: string;
  turnId: string;
  parentItemId?: string;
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
  status: ItemStatus;
  kind: ToolKind;
  title: string;
  rawInput: JsonValue;
  locations: ToolLocation[];
  content: ToolContent[];
  command?: string;
  cwd?: string;
  output?: string;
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
export interface SubagentItem {
  type: "subagent";
  id: string;
  turnId: string;
  parentItemId?: string;
  status: ItemStatus;
  childSessionId: string;
  task: string;
  reason?: string;
  result?: string;
}
export interface DelegationItem {
  type: "delegation";
  id: string;
  turnId?: string;
  parentItemId?: string;
  status: ItemStatus;
  delegation: Delegation;
  task: string;
  notification: DelegationNotification;
  receipt?: DelegationReceipt;
  reason?: string;
}
export interface DelegationReceipt {
  turnId: string;
  revision: number;
  status: EndStatus;
  text: string;
  partial?: true;
  permissionMode?: DelegationPermissionMode;
  deliveredToTurnId?: string;
  reason?: string;
}
export interface HandoffItem {
  type: "handoff";
  id: string;
  turnId?: string;
  parentItemId?: string;
  status: "completed";
  fromRuntimeId: string;
  toRuntimeId: string;
  method: "native" | "replay";
  replayBudgetTokens?: number;
  replayedTokens: number;
}
export interface CompactionItem {
  type: "compaction";
  id: string;
  turnId?: string;
  parentItemId?: string;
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
  status: "failed";
  message: string;
  retryable: boolean;
}
export interface NoticeItem {
  type: "notice";
  id: string;
  turnId?: string;
  parentItemId?: string;
  status: "completed";
  text: string;
}
export interface QuestionItem {
  type: "question";
  id: string;
  turnId: string;
  parentItemId: string;
  status: RequestStatus;
  prompt: string;
  options: QuestionOption[];
  multiSelect: boolean;
  allowFreeText: boolean;
  secret: boolean;
  elicitation?: McpElicitation;
  answer?: QuestionAnswer;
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
}
export interface DelegationTree {
  type: "DelegationTree";
  rootSessionId: string;
  rootRuntimeId: string;
  rootDeviceId: string;
  delegations: Delegation[];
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
export interface SessionInjections {
  type: "SessionInjections";
  sessionId: string;
  delegationToolsEnabled: boolean;
  sessionDelegationTools?: boolean;
  globalDelegationTools?: boolean;
  estimated: true;
  items: Injection[];
  totalEstimatedTokens: number;
}
export interface Injection {
  kind: string;
  source: string;
  name: string;
  estimatedTokens: number;
}
export interface GlobalDelegationTools {
  type: "GlobalDelegationTools";
  enabled: boolean;
}
export interface Ok {
  type: "Ok";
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
export interface CommandError {
  type: "CommandError";
  code: string;
  message: string;
}
export interface Cancel {
  type: "Cancel";
  requestId: string;
}
export interface RuntimeUpdated {
  type: "RuntimeUpdated";
  runtime: Runtime;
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
  endStatus?: EndStatus;
  exitCode?: number;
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
}
export interface Credit {
  type: "Credit";
  streamId: string;
  credit: number;
}
