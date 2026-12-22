// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type PluginId = string;
export type LocalizedText =
  | string
  | {
      zh: string;
      en: string;
    };
/**
 * 执行前先问用户的话，用于删除等不能撤销的动作。
 */
export type LocalizedText1 =
  | string
  | {
      zh: string;
      en: string;
    };
export type PluginActionField = PluginActionField1;
export type PluginViewId = string;
export type PluginIcon =
  | "activity"
  | "alert"
  | "book"
  | "bot"
  | "box"
  | "bug"
  | "calendar"
  | "chart"
  | "chat"
  | "check"
  | "clock"
  | "cloud"
  | "code"
  | "database"
  | "diff"
  | "download"
  | "eye"
  | "file"
  | "folder"
  | "gauge"
  | "git-branch"
  | "git-commit"
  | "globe"
  | "history"
  | "image"
  | "inbox"
  | "key"
  | "layers"
  | "link"
  | "list"
  | "monitor"
  | "network"
  | "package"
  | "play"
  | "search"
  | "server"
  | "settings"
  | "shield"
  | "sparkles"
  | "table"
  | "tag"
  | "terminal"
  | "tool"
  | "trash"
  | "user"
  | "waypoints";
/**
 * 插件目录内的 HTML 文件，须放在子目录里。该子目录就是客户端可以读取的界面目录。
 */
export type PluginWebEntry = string;

export interface PluginManifest {
  id: PluginId;
  name: LocalizedText;
  description?: LocalizedText;
  version: string;
  api: 1;
  entry: string;
  activation?: "onDemand";
  restart?: {
    max: number;
    windowSec: number;
  };
  contributes: PluginContributions;
}
export interface PluginContributions {
  workspaceProvider?: boolean;
  turnHooks?: ("starting" | "ending")[];
  peer?: boolean;
  coordinator?: boolean;
  sessionMessages?: boolean;
  contextRefresh?: boolean;
  /**
   * 可以用 host.request 查询本机全部会话的模型请求记录和汇总，不含对话内容。
   */
  usageHistory?: boolean;
  session?: {
    instructions?: string;
    tools?: PluginTool[];
  };
  commands?: PluginCommand[];
  actions?: PluginAction[];
  panels?: PluginPanel[];
  cards?: PluginCard[];
  pages?: PluginPage[];
  openers?: PluginOpener[];
}
export interface PluginTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    [k: string]: unknown;
  };
}
export interface PluginCommand {
  name: string;
  description: string;
  argumentHint?: string;
  prompt: string;
}
export interface PluginAction {
  id: string;
  title: LocalizedText;
  confirm?: LocalizedText1;
  item?: boolean;
  fields: PluginActionField[];
}
export interface PluginActionField1 {
  id: string;
  title: LocalizedText;
  type: "text" | "boolean" | "enum" | "selector";
  /**
   * @minItems 1
   */
  options?: [string, ...string[]];
  source?: "session" | "project" | "peer";
}
export interface PluginPanel {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
  kind: "native" | "web";
  entry?: PluginWebEntry;
  multiple?: boolean;
  requires?: "project" | "session";
}
export interface PluginCard {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
}
export interface PluginPage {
  id: PluginViewId;
  title: LocalizedText;
  icon: PluginIcon;
  kind: "native" | "web";
  entry?: PluginWebEntry;
}
export interface PluginOpener {
  /**
   * @minItems 1
   */
  accepts: ["file" | "diff" | "url", ...("file" | "diff" | "url")[]];
  panel: PluginViewId;
}
