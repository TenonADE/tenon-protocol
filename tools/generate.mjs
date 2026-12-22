import { mkdir, readFile, writeFile } from "node:fs/promises";
import { compileFromFile } from "json-schema-to-typescript";

const directory = new URL("../ts/src/generated/", import.meta.url);
for (const entry of ["transport", "connection", "plugin-manifest", "plugin-rpc"]) {
  const name = entry === "transport" ? "protocol" : entry;
  const output = new URL(`${name}.ts`, directory);
  const types = await compileFromFile(`schema/v1/${entry}.schema.json`, {
    additionalProperties: false,
    maxItems: 10,
    bannerComment: "// 由 pnpm gen 根据 schema/v1 生成，请勿手改。",
  });
  const path = `ts/src/generated/${name}.ts`;
  if (process.argv.includes("--check")) {
    if (types !== await readFile(output, "utf8")) {
      throw new Error(`${path} 已过期，请执行 pnpm gen 并提交生成物。`);
    }
    console.log(`${path} 与 schema/v1 一致。`);
  } else {
    await mkdir(directory, { recursive: true });
    await writeFile(output, types);
    console.log(`已生成 ${path}。`);
  }
}
