// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type PluginId = string;
export type PluginActionField = PluginActionField1;

export interface PluginManifest {
  id: PluginId;
  name: string;
  version: string;
  api: 1;
  entry: string;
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
  approvalReview?: boolean;
  sessionMessages?: boolean;
  session?: {
    instructions?: string;
    tools?: PluginTool[];
  };
  actions?: PluginAction[];
  view?: {
    title: string;
  };
}
export interface PluginTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    [k: string]: unknown;
  };
}
export interface PluginAction {
  id: string;
  title: string;
  fields: PluginActionField[];
}
export interface PluginActionField1 {
  id: string;
  title: string;
  type: "text" | "boolean" | "enum" | "selector";
  /**
   * @minItems 1
   */
  options?: [string, ...string[]];
  source?: "session" | "project" | "peer";
}
