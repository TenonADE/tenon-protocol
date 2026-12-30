import capabilities from "../../schema/v1/capabilities.schema.json" with { type: "json" };
import commands from "../../schema/v1/commands.schema.json" with { type: "json" };
import entities from "../../schema/v1/entities.schema.json" with { type: "json" };
import events from "../../schema/v1/events.schema.json" with { type: "json" };
import items from "../../schema/v1/items.schema.json" with { type: "json" };
import peers from "../../schema/v1/peers.schema.json" with { type: "json" };
import remoteRun from "../../schema/v1/remote-run.schema.json" with { type: "json" };
import transport from "../../schema/v1/transport.schema.json" with { type: "json" };
import manifest from "../../schema/v1/plugin-manifest.schema.json" with { type: "json" };
import plugins from "../../schema/v1/plugins.schema.json" with { type: "json" };

// 这里只读取定位分支和字段所需的关键字。先由 Ajv 校验结构，再核对跨字段关系。
export type Schema = {
  type?: string;
  $ref?: string;
  oneOf?: { $ref: string }[];
  anyOf?: Schema[]; // JSON 原始输入和选项值由 Ajv 直接校验，保留所有键。
  properties?: Record<string, Schema>;
  additionalProperties?: Schema | boolean;
  items?: Schema;
  const?: string | boolean | number;
  enum?: string[];
};
export type Document = Schema & { $id: string; title: string; definitions: Record<string, Schema> };

export const formats = {
  date: (value: string) => {
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  },
  // 单个 Unicode 推荐表情序列，也接受省略表情样式选择符的单个图形（如 ❤）。
  emoji: new RegExp("^(?:\\p{RGI_Emoji}|[\\p{Extended_Pictographic}&&\\p{Emoji}])$", "v"),
};

export const schemas: Document[] = [transport, commands, entities, events, items, capabilities, peers, remoteRun, manifest, plugins];
export { commands, entities, events, items, manifest, transport };
