import { mkdir, readFile, writeFile } from "node:fs/promises";
import { compileFromFile } from "json-schema-to-typescript";
import { generateDart } from "./generate-dart.mjs";

const root = new URL("../", import.meta.url);

async function save(path, content) {
  const output = new URL(path, root);
  if (process.argv.includes("--check")) {
    if (content !== await readFile(output, "utf8")) throw new Error(`${path} 已过期，请执行 pnpm gen 并提交生成物。`);
    console.log(`${path} 与 schema/v1 一致。`);
  } else {
    await mkdir(new URL("./", output), { recursive: true });
    await writeFile(output, content);
    console.log(`已生成 ${path}。`);
  }
}

for (const entry of ["transport", "connection", "relay", "plugin-manifest", "plugin-rpc"]) {
  const name = entry === "transport" ? "protocol" : entry;
  await save(`ts/src/generated/${name}.ts`, await compileFromFile(`schema/v1/${entry}.schema.json`, {
    additionalProperties: false,
    maxItems: 10,
    bannerComment: "// 由 pnpm gen 根据 schema/v1 生成，请勿手改。",
  }));
}
await save("dart/lib/src/generated/protocol.dart", generateDart());
