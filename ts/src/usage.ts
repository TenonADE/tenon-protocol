// 用量弹层、轮次统计和精简传输共用同一套口径。所有输入记录从新到旧。
import type { UsageMetrics, UsageRecord, UsageRequest } from "./generated/protocol.js";

export const RECENT_REQUESTS = 12;
export const freshInput = (request: UsageRequest) => request.inputTokens + (request.cacheWriteTokens ?? 0);

/** 只有工具开始或整段交付时，起止同刻，无法从中分辨等待时间。 */
export function waitMs({ durationMs, firstTokenMs, calls }: Pick<UsageRequest, "durationMs" | "firstTokenMs" | "calls">) {
  if (calls || firstTokenMs === undefined || durationMs !== undefined && firstTokenMs >= durationMs) return;
  return firstTokenMs;
}

export function generationMs(request: Pick<UsageRequest, "durationMs" | "firstTokenMs" | "outputTokens" | "calls">) {
  const first = waitMs(request);
  if (first === undefined || request.durationMs === undefined || !request.outputTokens) return 0;
  const ms = request.durationMs - first;
  return ms >= 500 ? ms : 0;
}

export function requestSpeed(request: UsageRequest) {
  const ms = generationMs(request);
  return ms ? request.outputTokens! * 1000 / ms : undefined;
}

export function median(values: number[]) {
  if (!values.length) return;
  values.sort((a, b) => a - b);
  const i = Math.floor(values.length / 2);
  return values.length % 2 ? values[i]! : (values[i - 1]! + values[i]!) / 2;
}

export function totalOf(records: readonly UsageRecord[]): UsageMetrics | undefined {
  if (!records.length) return;
  const total: UsageMetrics = { requests: 0, input: 0, fresh: 0, partialOutput: false };
  const waits: number[] = [];
  let measured = 0, timedOutput = 0, timedMs = 0;
  for (const { request, childSessionId } of records) {
    total.requests += request.calls ?? 1;
    const fresh = freshInput(request);
    total.fresh += fresh;
    if (request.cacheReadTokens !== undefined) {
      total.cached = (total.cached ?? 0) + request.cacheReadTokens;
      measured += fresh + request.cacheReadTokens;
    }
    if (request.outputTokens === undefined) total.partialOutput = true;
    else total.output = (total.output ?? 0) + request.outputTokens;
    if (request.subagent || childSessionId) {
      total.subagentRequests = (total.subagentRequests ?? 0) + (request.calls ?? 1);
      continue;
    }
    const wait = waitMs(request);
    if (wait !== undefined) waits.push(wait);
    const ms = generationMs(request);
    if (ms) {
      timedOutput += request.outputTokens!;
      timedMs += ms;
      total.timedRequests = (total.timedRequests ?? 0) + 1;
    }
  }
  total.input = total.fresh + (total.cached ?? 0);
  if (measured > 0) total.hitRate = total.cached! / measured;
  if (timedMs) total.speed = timedOutput * 1000 / timedMs;
  if (waits.length) {
    total.waitRequests = waits.length;
    total.firstTokenMs = median(waits);
  }
  return total;
}

export function recentSamples(records: readonly UsageRecord[]) {
  return records.filter(({ request, childSessionId }) => !childSessionId && !request.subagent &&
    waitMs(request) !== undefined).slice(0, RECENT_REQUESTS);
}

export function turnOf(record: UsageRecord) {
  return record.parentTurnId ?? record.turnId;
}
