import { Ajv } from "ajv";
import manifest from "../../schema/v1/plugin-manifest.schema.json" with { type: "json" };
import type { PluginManifest } from "./generated/plugin-manifest.js";

export type * from "./generated/plugin-manifest.js";

const ajv = new Ajv({ ownProperties: true });
const validate = ajv.compile<PluginManifest>(manifest);

// 静态清单也是安装时的权限声明，拒绝未知贡献，不做 v4 消息的字段裁剪。
export function decodePluginManifest(input: unknown): PluginManifest {
  if (!validate(input)) throw new TypeError(ajv.errorsText(validate.errors));
  return input;
}
