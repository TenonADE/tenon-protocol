import { Ajv } from "ajv";
import schema from "../../schema/v1/feedback.schema.json" with { type: "json" };
import type { FeedbackSubmission } from "./generated/feedback.js";

export * from "./generated/feedback.js";

// HTTP 层在解析 JSON 前检查原始请求体大小。
export const FEEDBACK_MAX_BODY_BYTES = 64 * 1024;

const ajv = new Ajv({ ownProperties: true });
const validate = ajv.compile<FeedbackSubmission>(schema);

export function decodeFeedbackSubmission(input: unknown): FeedbackSubmission {
  if (!validate(input)) throw new TypeError(ajv.errorsText(validate.errors));
  return input;
}
