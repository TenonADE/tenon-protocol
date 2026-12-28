// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type FeedbackPlatform = "macos" | "windows" | "linux" | "ios" | "android";
export type FeedbackShortText = string;
export type FeedbackFile = FeedbackFile1;
export type FeedbackFileKind = "image" | "video" | "log";

export interface FeedbackSubmission {
  text: string;
  contact?: string;
  client: FeedbackClient;
  context?: FeedbackContext;
  /**
   * @maxItems 8
   */
  files?: FeedbackFile[];
}
export interface FeedbackClient {
  platform: FeedbackPlatform;
  version: string;
  os: string;
  device?: string;
}
export interface FeedbackContext {
  page?: FeedbackShortText;
  errorCode?: FeedbackShortText;
  connection?: FeedbackShortText;
  daemonVersion?: FeedbackShortText;
  harness?: FeedbackShortText;
}
export interface FeedbackFile1 {
  id: string;
  kind: FeedbackFileKind;
  name: string;
  size: number;
}

export const FEEDBACK_MAX_FILES = 8;
export const FEEDBACK_MAX_FILE_BYTES = {
  "image": 10485760,
  "video": 52428800,
  "log": 2097152
} as const satisfies Record<FeedbackFileKind, number>;
