import { expect, it } from "vitest";
import { canUsePeerCommand, clipText, commandResultTypes, decodeCommand, decodeItem, negotiatePeerFeatures, receiptSummary } from "../src/index.js";
import { exchange } from "./fixtures.js";

const command = { type: "SubmitResult", sessionId: "s", outcome: "done", summary: "ok" } as const;

it("提交结果按 MCP 连接协商，长度按码点限制，不向对端开放", () => {
  exchange("result-submission");
  const feature = { resultSubmission: true };
  expect(negotiatePeerFeatures(feature, feature).resultSubmission).toBe(true);
  expect(negotiatePeerFeatures(feature, {}).resultSubmission).toBe(false);
  expect(commandResultTypes.SubmitResult).toBe("Ok");
  expect(canUsePeerCommand("full", command)).toBe(false);
  const full = { ...command, summary: "🦊".repeat(1200), openIssues: Array(5).fill("长".repeat(200)), decision: "d".repeat(300) };
  expect(decodeCommand(full)).toEqual(full);
  // 未知枚举按旧端不认识的命令处理。
  expect(decodeCommand({ ...command, outcome: "failed" })).toBeUndefined();
  for (const fields of [{ summary: " " }, { summary: "x".repeat(1201) }, { openIssues: Array(6).fill("x") },
    { openIssues: ["x".repeat(201)] }, { decision: "x".repeat(301) }]) {
    expect(() => decodeCommand({ ...command, ...fields })).toThrow();
  }
});

it("回执摘要可省略，未提交时只有截取的正文", () => {
  const delegation = { type: "Delegation", id: "d", parentSessionId: "root", rootSessionId: "root", childSessionId: "c", depth: 1,
    revision: 1, deviceId: "host", runtimeId: "r", projectId: "p", state: "completed" };
  const receipt = { turnId: "t", revision: 1, status: "completed", text: "全文" } as const;
  const item = (summary?: object) => ({ type: "delegation", id: "i", status: "completed", notification: "after_turn", task: "q", delegation,
    receipt: { ...receipt, ...(summary && { summary }) } });
  for (const summary of [undefined, { submitted: false, text: "" }, { submitted: true, outcome: "blocked", text: "缺密钥", decision: "?" }]) {
    expect(decodeItem(item(summary))).toEqual(item(summary));
  }
  for (const summary of [{ submitted: true, text: "x" }, { submitted: false, outcome: "done", text: "x" }]) {
    expect(() => decodeItem(item(summary))).toThrow();
  }
  expect(receiptSummary(receipt)).toEqual({ submitted: false, text: "全文" });
  const summary = { submitted: true, outcome: "done", text: "x" } as const;
  expect(receiptSummary({ ...receipt, summary })).toBe(summary);
  expect(clipText("🦊".repeat(4), 4)).toBe("🦊".repeat(4));
  expect(clipText("🦊".repeat(5), 4)).toBe("🦊🦊🦊…");
});
