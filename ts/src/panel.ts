// 面板网页和客户端之间的约定。桌面端用 iframe，手机端用 WebView，注入同一个 window.tenonPanel。
import type { JsonValue, PluginContext, PluginLink } from "./generated/protocol.js";

export type { JsonValue, PluginContext, PluginLink };

export interface PanelEnvironment {
  locale: "zh" | "en";
  appearance: "light" | "dark";
  /** 颜色、圆角和字体的 --tn-* 变量，键含前缀，值已算好。客户端也会把它们写到页面的 :root。 */
  theme: Record<string, string>;
}

export interface PanelUpdate {
  /** 标签标题，空字符串恢复成清单里的标题。 */
  title?: string;
  /** 标签上的短文字，空字符串清除。 */
  badge?: string;
  /** 为 true 时，用户关闭标签前先确认。 */
  confirmClose?: boolean;
  /** 重新打开时随 panel.open 送回，序列化后最多 PANEL_STATE_BYTES 字节。 */
  state?: JsonValue;
}

/** 内置整页用入口文件声明可选能力，客户端选定加载哪台电脑的网页前就能识别。 */
export function panelCapabilities(entry?: string): { multiHost?: true } {
  return entry?.endsWith("/multi-host.html") ? { multiHost: true } : {};
}

export interface PanelHost {
  id: string;
  name: string;
  /** 客户端绘制的图标（data URL）。 */
  icon: string;
  /** 仅查看页面的本机附带标识。图标为 data URL，文字用于悬停和读屏。 */
  localMark?: { icon: string; label: string };
  status: "opening" | "ready" | "offline" | "outdated" | "disabled" | "failed";
  /** 仅 ready 时存在。每次打开都不同，重连后旧通道的消息不再有效。 */
  channel?: number;
}

export interface TenonPanel {
  /** 插件进程接受 panel.open 后完成。 */
  readonly ready: Promise<{ context: PluginContext; state?: JsonValue }>;
  readonly environment: PanelEnvironment;
  /** 发给插件进程的 panel.message。daemon 收下后完成，连接断开时失败。 */
  send(payload: JsonValue, channel?: number): Promise<void>;
  /** 收插件进程的 host.panelMessage。返回 Promise 时，处理完才继续接收，用来限制大量输出。只有一个监听者。 */
  onMessage(listener: (payload: JsonValue, channel?: number) => void | Promise<void>): void;
  /** 仅支持多机的内置整页。订阅勾选的电脑，首次及变化时给全量。省略 channel 仍与本机页面进程通信。 */
  onHosts?(listener: (hosts: PanelHost[]) => void): void;
  /** 语言、深浅或主题变化。 */
  onEnvironment(listener: (environment: PanelEnvironment) => void): void;
  /** 接收交给本面板打开的目标，包括内置请求面板的模型请求。 */
  onOpen(listener: (target: PluginLink) => void): void;
  update(change: PanelUpdate): void;
  /** 打开任务、文件、改动、网址或模型请求。网址须由用户点击触发。 */
  open(link: PluginLink): void;
}

export const PANEL_STATE_BYTES = 16 * 1024;

/** 页面加载后用它向上级窗口送一个 MessagePort，之后都走这个端口。每次加载对应一次 panel.open。 */
export const PANEL_PORT_MESSAGE = "tenon:panel-port";

export type PanelToPage =
  | { type: "environment"; environment: PanelEnvironment }
  | { type: "opened"; context: PluginContext; state?: JsonValue }
  | { type: "hosts"; hosts: PanelHost[] }
  | { type: "message"; payload: JsonValue; channel?: number }
  | { type: "sent"; id: number; error?: string }
  | { type: "target"; target: PluginLink };

export type PanelFromPage =
  | { type: "received"; channel?: number }
  | { type: "send"; id: number; payload: JsonValue; channel?: number }
  | { type: "update"; change: PanelUpdate }
  | { type: "open"; link: PluginLink }
  | { type: "shortcut"; key: string };

declare global {
  interface Window {
    /** 只在面板网页里存在。 */
    tenonPanel: TenonPanel;
  }
}
