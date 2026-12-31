import { expect, it } from "vitest";
import sample from "../../fixtures/valid/canvas.json" with { type: "json" };
import invalid from "../../fixtures/invalid/canvas.json" with { type: "json" };
import { decodeCanvasLayout } from "../src/index.js";

it("按原顺序解码画布，不填入默认值，拒绝不合规清单", () => {
  expect(decodeCanvasLayout(sample)).toStrictEqual(sample);
  for (const input of invalid) expect(() => decodeCanvasLayout(input)).toThrow(TypeError);
});

it("画布最多 40 页，标题按 Unicode 码点计数", () => {
  const title = "🙂".repeat(80);
  const pages = Array.from({ length: 40 }, (_, i) => ({ title, path: `${i}.html` }));
  expect(decodeCanvasLayout({ version: 1, pages }).pages).toEqual(pages);
  expect(() => decodeCanvasLayout({ version: 1, pages: [...pages, { title, path: "40.html" }] })).toThrow(TypeError);
  expect(() => decodeCanvasLayout({ version: 1, pages: [{ title: title + "!", path: "a.html" }] })).toThrow(TypeError);
});
