import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import vector from "../../fixtures/connection/fragments.json" with { type: "json" };
import { MAX_FRAGMENT_BYTES, RecordAssembler, splitRecord } from "../src/connection/index.js";

it("分片与样本一致，拼回原样，同一个拼装器可连续使用", () => {
  expect(MAX_FRAGMENT_BYTES).toBe(vector.maxFragmentBytes);
  const { recordHex, fragmentHex } = vector.small;
  expect([...splitRecord(Buffer.from(recordHex, "hex"))].map(part => Buffer.from(part).toString("hex"))).toEqual(fragmentHex);
  const assembler = new RecordAssembler();
  for (const { length, count, flags, fragmentLengths, wireSha256 } of vector.records) {
    const record = Uint8Array.from({ length }, (_, i) => i & 255);
    const parts = [...splitRecord(record)];
    expect(parts).toHaveLength(count);
    expect(parts.map(part => part[0]).join("")).toBe(flags);
    if (fragmentLengths) expect(parts.map(part => part.length)).toEqual(fragmentLengths);
    expect(createHash("sha256").update(Buffer.concat(parts)).digest("hex")).toBe(wireSha256);
    const results = parts.map(part => assembler.add(part));
    expect(results.slice(0, -1).every(item => item === undefined)).toBe(true);
    expect(Buffer.from(results.at(-1)!).equals(record)).toBe(true);
  }
});

it("拒绝空片、未知标记、不满的中间片和过长的内容", () => {
  for (const { name, fragments } of vector.invalid) {
    const parts = fragments.flatMap(({ flag, length, repeat = 1 }) => Array.from({ length: repeat }, () => {
      const part = new Uint8Array(length);
      if (flag !== undefined) part[0] = flag;
      return part;
    }));
    const assembler = new RecordAssembler();
    for (const part of parts.slice(0, -1)) expect(assembler.add(part)).toBeUndefined();
    expect(() => assembler.add(parts.at(-1)!), name).toThrow();
  }
});
