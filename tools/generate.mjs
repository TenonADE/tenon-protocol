import { mkdir, readFile, writeFile } from "node:fs/promises";
import { compileFromFile } from "json-schema-to-typescript";
import feedback from "../schema/v1/feedback.schema.json" with { type: "json" };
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

// 两端共用附件清单和按类别校验 size 的上限。
const maxFiles = feedback.properties.files.maxItems;
const fileBytes = feedback.definitions.FeedbackFile.allOf.map(rule =>
  [rule.if.properties.kind.const, rule.then.properties.size.maximum]);

for (const entry of ["transport", "connection", "relay", "feedback", "canvas", "plugin-manifest", "plugin-rpc"]) {
  const name = entry === "transport" ? "protocol" : entry;
  let content = await compileFromFile(`schema/v1/${entry}.schema.json`, {
    additionalProperties: false,
    maxItems: entry === "feedback" ? -1 : 10,
    bannerComment: "// 由 pnpm gen 根据 schema/v1 生成，请勿手改。",
  });
  if (entry === "feedback") {
    content += `
export const FEEDBACK_MAX_FILES = ${maxFiles};
export const FEEDBACK_MAX_FILE_BYTES = ${JSON.stringify(Object.fromEntries(fileBytes), null, 2)} as const satisfies Record<FeedbackFileKind, number>;
`;
  }
  await save(`ts/src/generated/${name}.ts`, content);
}
await save("dart/lib/src/generated/protocol.dart", generateDart() + `
const feedbackMaxFiles = ${maxFiles};
const feedbackMaxFileBytes = {
${fileBytes.map(([kind, size]) => `  FeedbackFileKind.${kind}: ${size},`).join("\n")}
};
`);
