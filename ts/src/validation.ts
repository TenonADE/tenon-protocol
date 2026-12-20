import type {
  AnswerQuestion, ApprovalItem, DecideApproval, ProtocolError, QuestionAnswer, QuestionItem, Runtime, SessionConfig,
} from "./generated/protocol.js";

// 用已解码的题目核对回答。是否仍在等待、由谁回答，由持有会话的 daemon 检查。
export function isValidQuestionAnswer(question: QuestionItem, { selected, text }: QuestionAnswer): boolean {
  return (selected.length > 0 || text.length > 0)
    && (question.allowFreeText || text.length === 0)
    && (question.multiSelect || selected.length <= 1)
    && new Set(selected).size === selected.length
    && selected.every(id => question.options.some(option => option.id === id));
}

// 在 command.sessionId 对应的日志中查到条目后调用，不能只验证全局决策枚举。
export function canRespondToItem(
  item: ApprovalItem | QuestionItem, command: DecideApproval | AnswerQuestion,
): boolean {
  if (item.status !== "pending") return false;
  if (item.type === "approval") {
    return command.type === "DecideApproval" && item.id === command.approvalId && item.options.includes(command.decision);
  }
  return command.type === "AnswerQuestion" && item.id === command.questionId && isValidQuestionAnswer(item, command.answer);
}

// Schema 只知道全局取值范围。发起或接受一轮前还需核对目标 Runtime 的声明。
export function sessionConfigError(runtime: Runtime, config: SessionConfig): ProtocolError | undefined {
  const { id: runtimeId, capabilities } = runtime;
  const { modelId, options, permissionMode, planMode } = config;
  if (permissionMode && !capabilities.permissionModes.includes(permissionMode)) {
    return { type: "UnsupportedCapability", runtimeId, capability: "permissionModes", permissionMode };
  }
  if (planMode && !capabilities.planMode) {
    return { type: "UnsupportedCapability", runtimeId, capability: "planMode" };
  }
  if (modelId === undefined && options === undefined) return;
  const model = runtime.models.find(entry => entry.id === modelId);
  if (!model) return { type: "CommandError", code: "InvalidSessionConfig", message: "Unknown model" };
  for (const [id, value] of Object.entries(options ?? {})) {
    const descriptor = model.optionDescriptors.find(option => option.id === id);
    if (descriptor?.type === "boolean" && typeof value === "boolean") continue;
    if (descriptor?.type === "select" && descriptor.options.some(option => option.id === value)) continue;
    return { type: "CommandError", code: "InvalidSessionConfig", message: `Invalid model option: ${id}` };
  }
}
