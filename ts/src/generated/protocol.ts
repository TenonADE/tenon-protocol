// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type Message = Hello | Welcome | Reject | Request | Response | Error | Cancel | StreamData | StreamEnd | Credit;
export type Command =
  | GetLanStatus
  | CreatePairingOffer
  | ListTrustedClients
  | RevokeTrustedClient
  | ListProjects
  | ListRuntimes
  | CreateSession
  | ListSessions
  | SendTurn
  | SteerTurn
  | CancelTurn
  | DecideApproval
  | AnswerQuestion
  | Handoff
  | Subscribe
  | Unsubscribe
  | GetSnapshot
  | Delegate;
export type ApprovalDecision = "allow" | "deny";
export type CommandResult =
  | LanStatus
  | PairingOfferResult
  | ListTrustedClientsResult
  | ListProjectsResult
  | ListRuntimesResult
  | ListSessionsResult
  | Subscribed
  | Snapshot
  | Receipt
  | Ok
  | Session
  | Turn;
export type Entity = Device | Project | Runtime | Session | Run | Turn;
export type SessionEvent =
  | SessionCreated
  | RunStarted
  | RunEnded
  | TurnStarted
  | TurnEnded
  | TextDelta
  | MessageFinal
  | ToolStarted
  | ToolFinished
  | ApprovalRequested
  | ApprovalDecided
  | QuestionAsked
  | QuestionAnswered
  | HandoffStarted
  | HandoffCompleted
  | UsageUpdated
  | SnapshotRequired
  | DelegationStateChanged
  | UnknownEvent;
export type EndStatus = "completed" | "cancelled" | "failed";
export type MessageRole = "user" | "assistant";
export type DelegationState =
  "queued" | "accepted" | "running" | "awaiting_input" | "reported" | "completed" | "failed" | "cancelled" | "unknown";
export type ProtocolError = UnsupportedCapability | CommandError;
export type Capability =
  | "resume"
  | "steer"
  | "sessionMcp"
  | "disableBuiltinTools"
  | "nativeRemoteExec"
  | "permissionRequest"
  | "subSessions"
  | "usageReport";

export interface Hello {
  type: "Hello";
  versions: VersionRange;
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
}
export interface CreateSession {
  type: "CreateSession";
  projectId: string;
  runtimeId: string;
  title?: string;
}
export interface ListSessions {
  type: "ListSessions";
  projectId?: string;
}
export interface SendTurn {
  type: "SendTurn";
  sessionId: string;
  text: string;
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
  answer: string;
}
export interface Handoff {
  type: "Handoff";
  sessionId: string;
  toRuntimeId: string;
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
  targetSessionId: string;
  delegationId: string;
  task: string;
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
  id: string;
  deviceId: string;
  name: string;
  path: string;
}
export interface ListRuntimesResult {
  type: "ListRuntimesResult";
  runtimes: Runtime[];
}
export interface Runtime {
  type: "Runtime";
  id: string;
  deviceId: string;
  harness: string;
  accountId: string;
  capabilities: RuntimeCapabilities;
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
}
export interface Subscribed {
  type: "Subscribed";
  streamId: string;
}
export interface Snapshot {
  type: "Snapshot";
  sessionId: string;
  cursor: number;
  entities: Entity[];
  events: SessionEvent[];
}
export interface Run {
  type: "Run";
  id: string;
  sessionId: string;
  runtimeId: string;
  nativeSessionId: string;
}
export interface Turn {
  type: "Turn";
  id: string;
  runId: string;
  text: string;
}
export interface SessionCreated {
  type: "SessionCreated";
  sessionId: string;
  seq: number;
  session: Session;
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
  reason?: string;
}
export interface TextDelta {
  type: "TextDelta";
  sessionId: string;
  seq: number;
  turnId: string;
  messageId: string;
  delta: string;
}
export interface MessageFinal {
  type: "MessageFinal";
  sessionId: string;
  seq: number;
  turnId: string;
  messageId: string;
  role: MessageRole;
  text: string;
}
export interface ToolStarted {
  type: "ToolStarted";
  sessionId: string;
  seq: number;
  turnId: string;
  toolCallId: string;
  name: string;
  input?: string;
}
export interface ToolFinished {
  type: "ToolFinished";
  sessionId: string;
  seq: number;
  turnId: string;
  toolCallId: string;
  success: boolean;
  output?: string;
}
export interface ApprovalRequested {
  type: "ApprovalRequested";
  sessionId: string;
  seq: number;
  turnId: string;
  approvalId: string;
  prompt: string;
  toolCallId?: string;
}
export interface ApprovalDecided {
  type: "ApprovalDecided";
  sessionId: string;
  seq: number;
  approvalId: string;
  decision: ApprovalDecision;
}
export interface QuestionAsked {
  type: "QuestionAsked";
  sessionId: string;
  seq: number;
  turnId: string;
  questionId: string;
  prompt: string;
  options?: string[];
}
export interface QuestionAnswered {
  type: "QuestionAnswered";
  sessionId: string;
  seq: number;
  questionId: string;
  answer: string;
}
export interface HandoffStarted {
  type: "HandoffStarted";
  sessionId: string;
  seq: number;
  fromRunId: string;
  toRuntimeId: string;
}
export interface HandoffCompleted {
  type: "HandoffCompleted";
  sessionId: string;
  seq: number;
  fromRunId: string;
  toRunId: string;
}
export interface UsageUpdated {
  type: "UsageUpdated";
  sessionId: string;
  seq: number;
  runId: string;
  inputTokens: number;
  outputTokens: number;
}
export interface SnapshotRequired {
  type: "SnapshotRequired";
  sessionId: string;
  seq: number;
}
export interface DelegationStateChanged {
  type: "DelegationStateChanged";
  sessionId: string;
  seq: number;
  delegationId: string;
  revision: number;
  state: DelegationState;
  report?: string;
}
export interface UnknownEvent {
  type: "unknown-event";
  sessionId: string;
  seq: number;
  originalType: string;
}
export interface Receipt {
  type: "Receipt";
  delegationId: string;
  revision: number;
  state: DelegationState;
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
export interface StreamData {
  type: "StreamData";
  streamId: string;
  event: SessionEvent;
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
