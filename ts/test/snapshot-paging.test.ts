import { expect, it } from "vitest";
import { decodeCommand, decodeMessage, negotiatePeerFeatures, type Snapshot } from "../src/index.js";
import { exchange } from "./fixtures.js";

const snapshots = () => exchange("snapshot-paging").flatMap(frame =>
  frame.type === "Response" && frame.result.type === "Snapshot" ? [frame.result] : []);
const decode = (result: object) => decodeMessage({ type: "Response", requestId: "r", result });

it("分页快照要求双方都支持，before 必须和 limit 一起传", () => {
  const feature = { snapshotPaging: true };
  expect(negotiatePeerFeatures(feature, feature).snapshotPaging).toBe(true);
  expect(negotiatePeerFeatures(feature, { sessionActivity: true }).snapshotPaging).toBe(false);
  const base = { type: "GetSnapshot", sessionId: "s" };
  expect(decodeCommand({ ...base, limit: 50, before: "m1" })).toEqual({ ...base, limit: 50, before: "m1" });
  for (const fields of [{ limit: 0 }, { limit: 501 }, { limit: 1.5 }, { before: "m1" }, { limit: 1, before: "" }]) {
    expect(() => decodeCommand({ ...base, ...fields })).toThrow(TypeError);
  }
});

it("逐页接起来不重复，窗口外的审批连同工具一起给出", () => {
  const [first, older, oldest] = snapshots() as [Snapshot, Snapshot, Snapshot];
  expect([...oldest.items, ...older.items, ...first.items].map(item => item.id)).toEqual(["u1", "c1", "u2", "c2", "a2", "m2", "m3"]);
  expect(first.outsideItems).toEqual(older.items);
  expect(oldest).not.toHaveProperty("before");
});

it("窗口外的条目与 items 用同样的规则解码，两处不能有同一个 ID", () => {
  const [first] = snapshots() as [Snapshot];
  const [tool, approval] = first.outsideItems!;
  expect(decode({ ...first, outsideItems: [{ type: "FutureItem", id: "x" }, tool, approval] })).toMatchObject({ result: first });
  expect(() => decode({ ...first, outsideItems: [tool, tool] })).toThrow(TypeError);
  expect(() => decode({ ...first, outsideItems: [first.items[0]] })).toThrow(TypeError);
  expect(() => decode({ ...first, outsideItems: [{ ...approval, status: "answered", decision: "allowSession" }] })).toThrow(TypeError);
});
