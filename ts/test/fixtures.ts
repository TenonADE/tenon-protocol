import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { decodeMessage, type Message, type SessionEvent } from "../src/index.js";

export function log<T = SessionEvent>(name: string): T[] {
  const file = new URL(`../../fixtures/events/${name}.ndjson`, import.meta.url);
  return readFileSync(file, "utf8").trimEnd().split("\n").map(line => JSON.parse(line));
}

export function exchange(name: string) {
  const frames = log<Message>(`exchanges/${name}`);
  const pending = new Set<string>();
  for (const frame of frames) {
    expect(decodeMessage(frame)).toStrictEqual(frame);
    if (frame.type === "Request") pending.add(frame.requestId);
    if (frame.type === "Response" || frame.type === "Error") expect(pending.delete(frame.requestId)).toBe(true);
  }
  expect(pending.size).toBe(0);
  return frames;
}
