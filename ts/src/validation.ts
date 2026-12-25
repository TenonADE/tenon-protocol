import type {
  AnswerQuestion, ApprovalDecision, ApprovalItem, BatchQuestions, BatchResults, DecideApproval, McpFormField, McpFormValue,
  ProtocolError, QuestionAnswer, QuestionItem, Runtime, SessionConfig,
} from "./generated/protocol.js";

// 不自动写入 harness 的持久规则。没有临时许可时，审批留给用户。
export function unattendedDecision(options: readonly ApprovalDecision[]) {
  return (["allowOnce", "allowSession"] as const).find(decision => options.includes(decision));
}

function inRange(value: number, min?: number, max?: number) {
  return (min === undefined || value >= min) && (max === undefined || value <= max);
}

function matchesField(field: McpFormField, value: McpFormValue): boolean {
  switch (field.kind) {
    case "string":
      return typeof value === "string" && inRange([...value].length, field.minLength, field.maxLength);
    case "integer":
    case "number":
      return typeof value === "number" && Number.isFinite(value)
        && (field.kind === "number" || Number.isSafeInteger(value))
        && inRange(value, field.minimum, field.maximum);
    case "boolean": return typeof value === "boolean";
    case "select": return field.options?.some(option => option.id === value) === true;
    case "multiSelect":
      return Array.isArray(value) && inRange(value.length, field.minItems, field.maxItems)
        && new Set(value).size === value.length && value.every(id => field.options?.some(option => option.id === id));
  }
}

// 用已解码的题目核对回答。是否仍在等待、由谁回答，由持有会话的 daemon 检查。
export function isValidQuestionAnswer(question: QuestionItem, { selected, text, mcpContent }: QuestionAnswer): boolean {
  if ((!selected.length && !text) || (!question.allowFreeText && text) || (!question.multiSelect && selected.length > 1)
    || new Set(selected).size !== selected.length
    || !selected.every(id => question.options.some(option => option.id === id))) return false;
  const form = question.elicitation;
  if (form?.type !== "form" || selected[0] !== "accept") return mcpContent === undefined;
  if (!mcpContent || Object.keys(mcpContent).some(key => !Object.hasOwn(form.fields, key))) return false;
  return Object.entries(form.fields).every(([key, field]) =>
    Object.hasOwn(mcpContent, key) ? matchesField(field, mcpContent[key]) : !field.required);
}

// 提问卡的回答按位置对应题目。单看命令不知道有几题、每题几个选项。
export function isValidBatchResults(questions: BatchQuestions, results: BatchResults): boolean {
  return results.length === questions.length
    && results.every(({ option }, index) => option === undefined || option < questions[index].options.length);
}

// 在 command.sessionId 对应的日志中查到条目后调用，不能只验证全局决策枚举。
export function canRespondToItem(
  item: ApprovalItem | QuestionItem, command: DecideApproval | AnswerQuestion,
): boolean {
  if (item.status !== "pending") return false;
  if (item.type === "approval") {
    return command.type === "DecideApproval" && item.id === command.approvalId && item.options.includes(command.decision);
  }
  return !item.submission && command.type === "AnswerQuestion" && item.id === command.questionId && isValidQuestionAnswer(item, command.answer);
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
