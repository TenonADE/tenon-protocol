# 写一个面板插件

面板显示在桌面端的右侧边栏，内容全部来自插件。桌面端只负责标签、宽度、状态提示和网页隔离。有两种做法：

- **native**：插件返回列表、详情或表单数据，由客户端用原生样式显示。适合状态、队列和简单操作。
- **web**：插件自带网页，在沙箱里显示，通过消息与自己的插件进程通信。适合终端、编辑器和图表。

优先用 native。它不用处理主题、语言和断线，命令行也能查看。

## 最小示例

这个插件有一个列表和一个网页，没有依赖，也不用构建。目录如下：

```text
hello/
  tenon-plugin.json
  main.mjs
  ui/index.html
  ui/panel.js
```

`tenon-plugin.json`：

```json
{
  "id": "hello",
  "name": { "zh": "你好", "en": "Hello" },
  "description": { "zh": "面板插件示例。", "en": "A sample panel plugin." },
  "version": "0.1.0",
  "api": 1,
  "entry": "main.mjs",
  "activation": "onDemand",
  "contributes": {
    "panels": [
      { "id": "notes", "title": { "zh": "记录", "en": "Notes" }, "icon": "list", "kind": "native" },
      { "id": "echo", "title": { "zh": "回声", "en": "Echo" }, "icon": "terminal", "kind": "web", "entry": "ui/index.html", "requires": "project" }
    ],
    "actions": [
      { "id": "add", "title": { "zh": "添加", "en": "Add" }, "fields": [
        { "id": "text", "title": { "zh": "内容", "en": "Text" }, "type": "text" }
      ] },
      { "id": "remove", "title": { "zh": "删除", "en": "Delete" }, "item": true, "confirm": { "zh": "删除这条记录？", "en": "Delete this note?" }, "fields": [] }
    ]
  }
}
```

`main.mjs`：

```js
import { createInterface } from "node:readline";

const write = frame => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...frame }) + "\n");
const waiting = new Map();
let nextId = 0;
const request = (method, params) => new Promise((resolve, reject) => {
  const id = "p" + ++nextId;
  waiting.set(id, { resolve, reject });
  write({ id, method, params });
});

const notes = [];
let nextNote = 0;

const handlers = {
  initialize: () => null,
  shutdown: () => null,
  "view.get": () => ({
    content: {
      type: "list",
      items: notes.map(({ id, text }) => ({ id, title: text, actions: ["remove"] })),
      actions: ["add"],
      empty: { zh: "还没有记录", en: "No notes yet" },
    },
  }),
  "action.invoke": ({ actionId, itemId, values }) => {
    if (actionId === "add") notes.push({ id: String(++nextNote), text: values.text });
    else notes.splice(notes.findIndex(note => note.id === itemId), 1);
    write({ method: "view.changed", params: { viewId: "notes" } });
    return { type: "PluginActionResult", text: "" };
  },
  "panel.open": () => null,
};

async function onPanelMessage({ streamId, payload }) {
  for (const word of payload.text.split(" ")) {
    // 等上一条被收下再发下一条，输出再多也不会堆积。
    await request("host.panelMessage", { streamId, payload: { word } });
  }
}

for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params, result, error } = JSON.parse(line);
  if (!method) {
    const call = waiting.get(id);
    waiting.delete(id);
    if (error) call.reject(new Error(error.message));
    else call.resolve(result);
  } else if (method === "panel.message") {
    // 面板已关闭时发送会失败，不用处理。
    onPanelMessage(params).catch(() => {});
  } else if (id !== undefined) {
    const handler = handlers[method];
    if (handler) write({ id, result: handler(params) });
    else write({ id, error: { code: -32601, message: "Unknown method: " + method } });
  }
}
```

`ui/index.html`：

```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { margin: 0; padding: 16px; }
      button { color: var(--tn-accent-text); background: var(--tn-accent-default); border: 0; border-radius: var(--tn-radius-md); }
    </style>
    <script type="module" src="./panel.js"></script>
  </head>
  <body>
    <input id="text" /> <button id="send"></button>
    <pre id="log"></pre>
  </body>
</html>
```

`ui/panel.js`：

```js
const panel = window.tenonPanel;
const text = document.getElementById("text");
const send = document.getElementById("send");
const log = document.getElementById("log");

const translate = ({ locale }) => { send.textContent = locale === "zh" ? "发送" : "Send"; };
translate(panel.environment);
panel.onEnvironment(translate);
panel.onMessage(({ word }) => { log.textContent += word + "\n"; });

const { context, state } = await panel.ready;
log.textContent = context.cwd + "\n";
text.value = state?.draft ?? "";

text.addEventListener("input", () => panel.update({ state: { draft: text.value } }));
send.addEventListener("click", () => panel.send({ text: text.value }));
```

安装并试用：

```sh
tenon plugin install ./hello --link
tenon plugin enable hello
tenon plugin run hello add --values '{"text":"第一条"}'
tenon plugin view hello notes
```

然后在桌面端按 `⌘\`（Windows 和 Linux 为 `Ctrl+\`）打开右侧边栏，选择“记录”或“回声”。

## 清单

完整定义见 [plugin-manifest.schema.json](../schema/v1/plugin-manifest.schema.json)。安装前用户会看到全部贡献。同一插件里 panels、cards 和 pages 的 `id` 不能重复。

| 字段 | 作用 |
| --- | --- |
| `name`、`description`、各处 `title` | 显示文字，写成字符串或 `{ zh, en }` |
| `activation: "onDemand"` | 打开时才启动，见[进程何时运行](#进程何时运行) |
| `contributes.panels[]` | 右侧边栏的面板：`id`、`title`、`icon`、`kind`，web 另需 `entry` |
| `panels[].multiple` | 允许同时打开多个标签，例如终端。省略时再次打开会切到已有标签 |
| `panels[].requires` | `project` 需要这台电脑上的项目目录，`session` 需要打开的任务。不满足时不出现在选择列表里，daemon 也会拒绝。协调插件（`coordinator`）的面板只在绑定了它的任务里出现 |
| `contributes.openers[]` | `{ accepts, panel }`，用这个 web 面板打开 `file`、`diff` 或 `url` |
| `contributes.cards[]` | 任务概览里的一段 native 内容：`id`、`title`、`icon` |
| `contributes.pages[]` | 左侧图标栏的整页入口，字段同面板，没有 `multiple` 和 `requires` |
| `contributes.actions[]` | 按钮和表单，见[动作](#动作) |

`icon` 只能取以下名字：`activity`、`alert`、`book`、`bot`、`box`、`bug`、`calendar`、`chart`、`chat`、`check`、`clock`、`cloud`、`code`、`database`、`diff`、`download`、`eye`、`file`、`folder`、`gauge`、`git-branch`、`git-commit`、`globe`、`history`、`image`、`inbox`、`key`、`layers`、`link`、`list`、`monitor`、`network`、`package`、`play`、`search`、`server`、`settings`、`shield`、`sparkles`、`table`、`tag`、`terminal`、`tool`、`trash`、`user`、`waypoints`。

`entry` 必须是子目录里的 HTML 文件，如 `ui/index.html`。它所在的目录就是界面目录，客户端能读取其中的所有文件，不要放密钥或源码以外的私有数据。目录外的路径和指向目录外的链接都会被拒绝。

## 上下文

`view.get`、`action.invoke` 和 `panel.open` 都带 `context`。它由宿主填写，网页和客户端不能改写：

| 字段 | 内容 |
| --- | --- |
| `sessionId` | 当前任务，没有任务时省略 |
| `projectId`、`projectRoot` | 所属项目及其根目录 |
| `cwd` | 任务实际使用的目录。别的电脑交来的任务使用独立 worktree，它与 `projectRoot` 不同 |
| `locale` | 打开时的界面语言，`zh` 或 `en` |
| `computer` | `{ name, local }`，插件所在电脑的名字，以及发起请求的客户端是不是就在这台电脑上。旧版 daemon 不提供 |

- 读写文件和运行命令一律以 `cwd` 为准，不要用网页传来的目录。
- 会在这台电脑上弹出窗口的动作（如用默认应用打开文件），只在 `computer.local` 为真时提供，否则窗口会出现在用户看不到的电脑上。已配对的客户端一律为假。
- 面板、视图或动作使用期间，插件可用 `host.request` 读取该任务及它派出的任务，不要求绑定。

## native 视图

`view.get { viewId, context }` 返回 `{ content }`，`content` 是下面三种之一：

```ts
{ type: "list", items: Item[], groups?: Group[], badge?: string, empty?: Text, actions?: string[] }
{ type: "detail", text?: Text, fields: { label: Text, value: Text, link?: Link }[], actions?: string[] }
{ type: "form", text?: Text, actionId: string, values?: Record<string, string | boolean> }

type Text = string | { zh: string; en: string };
type Item = { id: string; title: Text; detail?: Text; icon?: Icon; tone?: "waiting" | "running" | "success" | "error"; link?: Link; actions?: string[];
  group?: string; status?: Text; place?: Place; updatedAt?: number };
type Group = { id: string; title: Text; empty?: Text; collapsed?: boolean };
type Place = { peerId?: string; sessionId?: string; projectId?: string; runtimeId?: string };
type Link =
  | { type: "session"; sessionId: string; peerId?: string; itemId?: string }
  | { type: "file"; path: string; line?: number }
  | { type: "artifactFile"; path: string; projectId?: string }
  | { type: "diff"; path: string }
  | { type: "url"; url: string };
```

`actions` 和 `actionId` 填清单里的动作 ID。`link` 让整行可点：任务直接打开，文件和改动交给能打开它们的面板，网址用浏览器或面板打开。任务在另一台电脑上时填 `peerId`，取自 `Delegation.targetPeerId`。可用 `itemId` 指向会话里待处理的审批、提问或委派授权，委派授权也可以填委派 ID。打开时选中该项，若已失效，回车不能代为处理其他项。

列表还可以这样用，客户端不认识的字段会忽略，各项仍按原顺序列出：

- **分段**：`groups` 按顺序给出各段标题，项目用 `group` 归到某一段。没有内容的段显示 `empty`，省略 `empty` 就不显示这一段。`collapsed` 的段默认收起。不属于任何一段的项目排在最前。
- **说明一项工作**：`status` 显示在标题右侧，颜色随 `tone`。`place` 只填 ID，客户端换成电脑、项目和 Agent 的名称，省略 `peerId` 表示插件所在的电脑，`sessionId` 用来认出 Agent 在别的电脑上运行的任务。`updatedAt` 是毫秒时间戳，显示为“5 分钟前”。
- **角标**：`badge` 显示在面板标签上，例如等用户处理的数量。

数据变化时发通知 `view.changed { viewId?, sessionId? }`，客户端会重新读取。省略 `viewId` 表示全部视图，省略 `sessionId` 表示所有任务。

### 动作

- `fields` 是执行前要填的内容，类型有 `text`、`boolean`、`enum`（带 `options`）和 `selector`（`source` 为 `session`、`project` 或 `peer`）。
- `item: true` 的动作只能对列表里的一项执行，`action.invoke` 会带 `itemId`。
- `confirm` 是执行前先问用户的话，用于删除等不能撤销的操作。
- 返回 `{ type: "PluginActionResult", text }`，`text` 不为空时显示给用户。它只能是一个字符串，需要双语时按 `context.locale` 选择。失败时返回 JSON-RPC 错误。

## web 面板

### 消息

网页和插件进程之间传任意 JSON，格式由插件自己定。每帧最多 1 MiB（含外壳），更大的内容要分段。

| 方向 | 方法 | 说明 |
| --- | --- | --- |
| 内核 → 插件 | `panel.open { streamId, viewId, context, state? }` | 返回 `null` 表示接受，返回错误则显示失败原因。`streamId` 标识这次打开 |
| 内核 → 插件 | 通知 `panel.message { streamId, payload }` | 网页调用了 `tenonPanel.send` |
| 内核 → 插件 | 通知 `panel.close { streamId, reason }` | 见[关闭和断开](#关闭和断开) |
| 插件 → 内核 | `host.panelMessage { streamId, payload }` | 发给网页，网页准备好接收时返回 `null` |
| 插件 → 内核 | `host.closePanel { streamId, reason? }` | 插件主动结束，`reason` 显示给用户 |
| 插件 → 内核 | 通知 `keepAlive { active, busy? }` | 见[进程何时运行](#进程何时运行) |

**大量输出时必须等 `host.panelMessage` 返回再发下一条。** 网页处理不过来时它会一直等待，这时应停止读取数据来源，例如暂停子进程的 stdout。每个面板最多有 256 条在排队，超过后返回错误。面板关闭后，等待中的请求以错误结束。

**先返回 `panel.open`，再发消息。** 返回之前调用 `host.panelMessage` 会立即得到错误。打开时就要显示的内容，在返回之后发。

### 网页里的接口

网页加载时已有 `window.tenonPanel`。类型来自 `@tenonade/protocol/panel`，在 TypeScript 里写 `import type {} from "@tenonade/protocol/panel"` 即可使用。

| 接口 | 作用 |
| --- | --- |
| `ready` | Promise，插件接受打开后得到 `{ context, state }` |
| `environment` | 当前的 `{ locale, appearance, theme }`，加载时就有 |
| `send(payload)` | 发给插件进程。daemon 收下后完成，断线时失败 |
| `onMessage(fn)` | 接收插件进程的消息。`fn` 返回 Promise 时，处理完才接收下一条 |
| `onEnvironment(fn)` | 语言、深浅色或主题变化 |
| `onOpen(fn)` | 接收交给本面板打开的目标，参数是 `PluginLink` |
| `update({ title, badge, confirmClose, state })` | 改标签标题、角标，关闭前是否确认，以及要保存的状态。只传要改的 |
| `open(link)` | 打开任务、文件、HTML 运行视图、改动、网址或模型请求。网址须由用户在本面板里点击触发，点击别处不算 |

三个 `on…` 各只保留最后一次设置的函数。设置之前到达的消息和打开目标不会丢失。

`state` 序列化后最多 16 KiB，保存在客户端，重新打开时通过 `panel.open` 和 `ready` 送回。只放恢复现场所需的标识和少量草稿，不要随每次输出更新。它来自网页，插件进程使用前要核对，不能当作授权依据。

### 运行 HTML

用户在文件面板点击“运行”时，面板调用 `window.tenonPanel.open({ type: "artifactFile", path: "web/index.html" })`，通知桌面或手机宿主打开独立的 HTML 运行视图。宿主从当前面板上下文取得会话，按 [`ReadArtifactFile`](v4.md#按需读取-html-和资源文件) 的规则解释相对路径和可选的 `projectId`。未协商 `artifactFiles` 时只保留静态预览。

`PluginArtifactFileLink` 由宿主直接处理，不加入插件清单的 `contributes.openers[].accepts`。文件面板保持静态只读。

### 定位模型请求

`PluginRequestLink` 只在桌面端和面板网页之间传递。桌面端按插件 ID `requests` 直接打开内置的「请求」面板，通过 `onOpen` 交付 `{ type: "request", sessionId, runId, at }`。三个定位字段分别取自 `ListUsageRequests` 返回的 `UsageRecord.sessionId`、`runId` 和 `request.at`。原生会话记录的时间含义可能不同，面板先查用量记录，再匹配原生请求。

清单的 `contributes.openers[].accepts` 仅允许 `file`、`diff` 和 `url`。多台电脑的版本可能不同，旧版桌面端会严格校验远端 `PluginList` 里的每份清单。只要一份清单声明了未知的 `request` 打开方式，整份插件列表就会被拒绝。

### 主题和语言

页面默认已有背景、文字颜色和字体。其余用 `--tn-*` 变量，切换主题时自动更新：

- 背景：`--tn-surface-app`、`-sidebar`、`-raised`、`-sunken`、`-popover`、`-hover`、`-selected`、`-code`
- 文字：`--tn-text-primary`、`-body`、`-secondary`、`-tertiary`、`-disabled`
- 边框：`--tn-border-subtle`、`-default`、`-strong`
- 强调色：`--tn-accent-default`、`-text`（强调色上的文字）、`-focus`
- 状态：`--tn-status-waiting`、`-running`、`-success`、`-error`
- 圆角和字体：`--tn-radius-sm` 到 `-2xl`，`--tn-font-sans`、`--tn-font-mono`

用画布绘制的内容（如终端）从 `environment.theme` 取算好的值，并在 `onEnvironment` 里重画。`<html>` 上有 `lang` 和 `data-appearance`。

### 网页的限制

- **不能联网。** `fetch`、图片和脚本只能读取自己的界面目录，WebSocket 和 WebRTC 不可用。需要网络时由插件进程请求，再发给网页。
- 脚本必须是界面目录里的文件，不能写在 HTML 里，也不能用 `eval`。样式可以内联，可以用 WebAssembly 和 `blob:` Worker。
- 入口 HTML 必须有 `<head>`。
- 不能使用 `localStorage`、Cookie、弹窗、表单提交、下载和剪贴板读取。可在用户点击后写剪贴板。
- 焦点在网页里时，`⌘\`、`⌘K` 和 `⌘B` 仍由桌面端处理，其他按键都归网页。Windows 和 Linux 上对应 `Ctrl`，终端类面板收不到这三个组合键。
- 切到其他标签时网页继续运行，收起右侧边栏也一样。切换任务或重启应用后会重新加载。

## 关闭和断开

`panel.close.reason` 有两种，处理方式不同：

- `closed`：用户关闭了标签。停止相关工作并清理。
- `detached`：网页断开，例如切换任务、断线、退出应用或重新加载。**用户还可能回来，不要停止工作。**

需要接回的面板（如终端）这样做：

1. 首次打开时生成一个标识，由网页用 `update({ state: { terminalId } })` 保存。
2. 收到 `detached` 时保留进程，记下最近的输出。
3. 再次收到 `panel.open` 且 `state.terminalId` 存在时接回，补发缺少的输出。这是新的 `streamId`。
4. 收到 `closed` 时结束进程。有工作在进行时用 `confirmClose: true` 让用户先确认。

用户关闭一个重启后还没点开过的标签时，客户端会先用保存的 `state` 打开，再发 `closed`，所以插件能收到清理通知。断线时关闭的标签，重新连上后同样补发，但只在桌面端没有退出、并且保存过 `state` 时有效。远端客户端也可能不再回来，长期没有接回的工作应自行设定清理时间。

## 进程何时运行

默认情况下，插件启用后一直运行。声明 `activation: "onDemand"` 后：

- 打开面板、显示视图或执行动作时启动，全部结束约 30 秒后停止。平时状态为 `idle`。
- 只能贡献 `panels`、`pages`、`openers` 和 `actions`，可以声明 `usageHistory`。需要工具、钩子、概览卡片等能力的插件不能使用。
- 面板断开后还有工作要继续时，发 `keepAlive { active: true }`，默认让 daemon 算忙碌，退出或升级前会先问用户。只需保留状态时发 `{ active: true, busy: false }`。例如终端保留空闲 shell 和历史，前台程序开始或结束时更新 `busy`，断开期间也要更新。无需保活时发 `{ active: false }`，同时解除忙碌。
- 随发行包内置时默认启用。用户从目录安装的仍默认关闭。
- 崩溃后不自动重启，用户重新打开面板即重试。

停用或崩溃时面板立即结束，桌面端显示原因和下一步。插件要保留的数据写进 `initialize.params.dataDir`，它也是进程的当前目录。

## 远端

已配对的客户端可以打开这台电脑上的面板，和它能在这台电脑上启动任务一致。界面文件也从这台电脑读取，插件不用区分本机和远端。安装、移除和启停用户安装的插件仍只能在本机进行，内置插件可以远程启停。网络较慢时界面文件会影响打开速度，应尽量打包和压缩。

## 构建和测试

- **进程**：打包成单个 `.mjs`，不带 `node_modules`。可以参考 `plugins/super-agent` 的 `build.mjs`。用 `@tenonade/protocol/plugin-rpc` 的类型和 `decodePluginRpc` 处理消息。stdout 只能写协议消息，日志用通知 `log`。
- **网页**：输出普通文件到界面目录。用 Vite 时设置 `base: "./"`，让资源使用相对路径。
- **本地修改**：用 `--link` 安装。网页改动在重新打开标签后生效，进程改动在停用再启用后生效，清单改动需要移除后重装。
- **命令行**：

  ```sh
  tenon plugin inspect ./hello
  tenon plugin view hello notes --project "$PROJECT_ID"
  tenon plugin run hello remove --view notes --item 1
  ```

- **单元测试**：启动入口进程，按行写入 `initialize`、`view.get`、`panel.open`，检查回复。web 面板的网页要在桌面端里测。
- **参考**：[测试用的面板插件](../../daemon/test/fixtures/plugins/panels)覆盖全部视图类型、背压和崩溃，daemon 的 `test/panels.test.ts` 和 desktop 的 `e2e/panels.spec.ts` 使用它。[协议样例](../fixtures/events/exchanges/plugin-panel.ndjson)是一次完整的打开、收发和关闭。

## 给客户端实现者

双方都协商到 `pluginPanels` 才能发送以下命令：

| 命令 | 结果 |
| --- | --- |
| `GetPluginView { pluginId, viewId, sessionId?, projectId?, subscribe? }` | `PluginView { content }`，变化时收到 `PluginViewChanged` |
| `InvokePluginAction { pluginId, actionId, values, viewId?, itemId?, sessionId?, projectId? }` | `PluginActionResult` |
| `GetPluginAsset { pluginId, path, offset? }` | `PluginAsset { size, data }`，每次最多 512 KiB，base64 |
| `OpenPluginPanel { pluginId, viewId, sessionId?, projectId?, locale?, state? }` | `PluginPanelOpened { streamId, context }` |
| `PluginPanelMessage { streamId, payload }`、`ClosePluginPanel { streamId }` | `Ok` |

`PluginPanelData` 沿用 `Credit`：打开后额度为 0，每条消耗一份，网页处理完再补。`Unsubscribe` 和断线对应 `detached`，`ClosePluginPanel` 对应 `closed`。面板被插件一方结束时收到 `StreamEnd { reason? }`。

网页通过 `PANEL_PORT_MESSAGE` 把一个 `MessagePort` 交给上级窗口，之后按 `PanelToPage` 和 `PanelFromPage` 通信。每次加载对应一次 `OpenPluginPanel`。新客户端应保持同样的隔离：不给同源权限、CSP 默认禁止联网，并单独阻止 WebRTC，因为 CSP 管不到它。
