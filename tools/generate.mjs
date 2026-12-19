import { mkdir, readFile, writeFile } from "node:fs/promises";
import { compileFromFile } from "json-schema-to-typescript";

const directory = new URL("../ts/src/generated/", import.meta.url);
const output = new URL("protocol.ts", directory);
const types = await compileFromFile("schema/v1/transport.schema.json", {
  additionalProperties: false,
  bannerComment: "// 由 pnpm gen 根据 schema/v1 生成，请勿手改。",
});

if (process.argv.includes("--check")) {
  if (types !== await readFile(output, "utf8")) {
    throw new Error("ts/src/generated/protocol.ts 已过期，请执行 pnpm gen 并提交生成物。");
  }
  console.log("ts/src/generated/protocol.ts 与 schema/v1 一致。");
} else {
  await mkdir(directory, { recursive: true });
  await writeFile(output, types);
  console.log("已生成 ts/src/generated/protocol.ts。");
}
