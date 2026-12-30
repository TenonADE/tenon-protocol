# 插件宿主协议

客户端与 daemon 用 v4 的 `Hello.features.plugins`、`Welcome.features.plugins` 协商。双方都为 true 才发送插件命令、推送和建会话时的插件绑定。未协商时保持原有会话行为。插件清单和 stdio RPC 各有独立入口，均不作为 v4 命令发送。

## 安装与使用

1. 本机用户用 `InspectPlugin { path }` 预览本地目录。只读 `tenon-plugin.json` 和目录内容，不运行代码。`PluginPreview` 返回完整清单、目录摘要 `digest` 和绑定时的估算注入量 `estimatedTokens`。贡献就是权限声明，预览和安装遇到未知贡献均拒绝。
2. 确认后用 `InstallPlugin { path, digest, link? }` 安装。宿主复核摘要，内容变化时重新预览。默认复制，显式 `link: true` 才链接。安装后默认停用。仅本机用户可预览、安装、移除以及启停这类插件。
3. `SetPluginEnabled { pluginId, enabled, autoBind? }` 启停插件，失败后再次启用可重试。`PluginInfo` 含清单、开关和进程状态。每个启用的插件运行一个 Node 子进程，声明 `activation: "onDemand"` 的只在使用时启动，平时状态为 `idle`。未声明 `restart` 时不自动重启，声明后在 `windowSec` 秒内最多重启 `max` 次。
4. `ListPlugins` 和 `GetPluginView` 的 `subscribe` 沿用 [Runtime 目录订阅](compatibility.md#请求与流)。`PluginUpdated { pluginId, plugin? }` 整项替换，省略 plugin 表示移除。`PluginViewChanged { pluginId, viewId, sessionId?, projectId? }` 提示重新读取这个视图。面板、概览卡片、整页和打开方式见[写一个面板插件](plugin-panels.md)。动作由清单声明，`InvokePluginAction.values` 按字段 ID 传值。宿主核对文本、布尔、枚举值或宿主提供的选择器 ID，客户端原生渲染。
5. `CreateSession.plugins` 和 `Session.plugins` 可选，缺省无显式绑定。[项目级绑定](#内置插件与项目范围)不写进 `Session.plugins`。`SetSessionPlugins` 在轮次之间整体替换，空列表解除全部显式绑定。每个绑定必须提供 `pluginId`，同一 ID 只出现一次。协调角色还可指定 `projectIds`。绑定变化后推送完整 `SessionUpdated`。工具集变化时按需换 Run 续接。
6. `CallPluginTool { name, arguments }` 仅供 MCP 门面调用。宿主按 `Hello.mcp` 绑定的会话、Run 和当前启用的工具表核对路由和输入，项目根由宿主填写。停用或未绑定时不注入。工具定义和插件说明用英文，说明在新原生上下文首轮前发送一次。`SessionInjections.items[].source` 记为 `plugin:<id>`，说明按原文、工具逐项按紧凑 JSON 的码点数除以 4 向上取整后相加。
7. `contributes.commands` 声明用户命令 `{ name, description, argumentHint?, prompt }`，插件启用后对所有会话可用，无需绑定。用户在输入框选择后，正文 `prompt` 只进入那一轮的消息，不常驻注入，也不写入 harness 的配置。正文用英文。见[输入框命令](v4.md#13-输入框命令和文件查找)。

见[插件管理样例](../fixtures/events/exchanges/plugins.ndjson)、[门面调用](../fixtures/events/exchanges/plugin-tool.ndjson)和[完整清单](../fixtures/valid/plugin-manifest.json)。

## 内置插件与项目范围

- `PluginInfo.builtin` 标识发行包内的插件，由宿主写入。默认关闭，声明 `activation: "onDemand"` 的除外：它们不注入、平时不占进程，首次出现时默认启用，用户停用后保持停用。用户从目录安装的插件一律默认关闭。用户可启停内置插件，不能移除。宿主仅从随包目录加载此类插件。协商 `builtinPlugins` 后，已配对的远端用户也可用 `SetPluginEnabled` 启停内置插件及其 `autoBind` 开关，其他插件返回 `Forbidden`。
- 启用插件只启动进程，工具仍按会话绑定提供。`PluginInfo.autoBind` 出现时表示该插件还支持“对所有会话生效”，值为当前开关，默认 false。用 `SetPluginEnabled.autoBind` 修改，停用插件时恢复为 false。没有该字段的插件收到 `autoBind: true` 时返回 `Forbidden`。
- `Project.pluginIds` 列出对这个项目的所有会话生效的插件，与会话自己的绑定取并集，权限等同显式绑定。协商 [`projectPlugins`](compatibility.md) 后用 `UpdateProject.pluginIds` 整体替换，空列表清除。已有会话下一轮生效。协调插件、未安装或重复的 ID 返回 `InvalidPlugin` 或 `NotFound`。Super Agent、话题和没有项目的会话不属于任何登记的项目，不受影响。样例见 [project-plugins](../fixtures/events/exchanges/project-plugins.ndjson)。
- 创建会话时绑定 `coordinator` 插件即为 Super Agent，宿主自动加上内置记忆的绑定，记忆未启用时一并启用，不改变 `autoBind`。返回的 `Session.plugins` 含完整绑定。此后 `SetSessionPlugins` 按提交的列表整体替换，客户端修改负责的项目时须带上要保留的绑定。
- 不带项目的新会话可绑定一个声明 `coordinator` 的插件，在[自己的目录](topics.md#独立工作目录)里运行。`projectIds` 是负责的本机项目，须已登记且不得重复。`remoteProjects` 另列[其他电脑上的项目](v4.md#15-其他电脑的项目和会话)。没有负责的本机项目时，daemon 返回 `[Session.projectId]`。多个 Super Agent 可以选择重叠的项目，但各自限于自己的委派树。子会话和话题不继承协调角色。
- 内置插件用 `tool.call.params.scope { projectId, projectIds, coordinator, readOnly? }` 接收宿主确认的项目和角色。其他电脑上的项目在 `projectIds` 中写作 `<peerId>:<projectId>`，记忆存在会话所在的电脑。用户输入及模型传参不能指定所有者、文件路径或扩大范围。显式绑定的第三方插件仍收到原有参数。
- `scope.readOnly` 缺省为 false。[话题](topics.md#读取私有记忆和任务清单)调用内置记忆和总管插件时，宿主传主对话的 `sessionId` 和范围，并带 `readOnly: true`。此时插件只允许 `memory_list`、`memory_search`、`memory_item` 的 `read` 和 `task` 的 `list`，其余操作返回 RPC 错误，不改动数据。
- 记忆只声明 `memory_list`、`memory_search` 和 `memory_item`。普通会话默认访问当前项目。Super Agent 默认访问自身私有记忆，选择负责的 `projectId` 后访问项目记忆。宿主平时不在提示中附加记忆内容或索引，只在 Super Agent [更换上下文](#更换上下文)或[带上下文开话题](topics.md#开话题)时带上它的私有记忆。

### Super Agent 角色说明

- coordinator 启用且直接绑定时，宿主把 `Session.superAgentSettings.roleInstructions` 作为独立的一层，原文附在插件内置说明之后，保留首尾空白和换行。未设置时不注入。只给该 Super Agent，派出的任务仍用自己的内置说明，不继承用户文字。
- 新原生会话支持追加系统提示时写入系统提示，同一原生会话内保持不变。不能追加时随首条消息发送，上下文压缩后随下一条消息补发当前有效内容。
- 中途新增且上下文里尚无这一层时，随下一条消息补发一次。编辑或清空不改写已送达的内容，停用或解绑也不撤回。新原生会话使用当时的设置。
- `SessionInjections.items` 单列 `{ source: "plugin:<id>", name: "roleInstructions", kind: "prompt", estimatedTokens }`，按注入原文的 Unicode 码点数除以 4 向上取整，计入总量，不返回正文。

## 子进程

`@tenonade/protocol/plugin-manifest` 导出 `PluginManifest` 和 `decodePluginManifest`。宿主还要验证入口实际位于安装目录内。`@tenonade/protocol/plugin-rpc` 导出 `PluginRpcMessage`、`decodePluginRpc` 和 `checkPluginRpcResult`。每行一个 JSON-RPC 2.0 对象，单帧最多 1 MiB。收端按方向和在途 ID 匹配回复，成功时调用 `checkPluginRpcResult(request, result)` 核对原方法。失败返回 `error { code, message }`。

| 发起方 | 请求 | 成功结果 |
| --- | --- | --- |
| 内核 | `initialize`、`shutdown`、`session.bound` | `null` |
| 内核 | `turn.starting`、`turn.ending` | `null`，分别在送给模型前、记录 TurnEnded 前等待 |
| 内核 | `context.collect` | `{ title, entries[], omitted, more }`，更换上下文时带给新原生会话的内容 |
| 内核 | `tool.call`、`action.invoke`、`view.get` | `PluginToolResult`、`PluginActionResult`、`{ content }` |
| 内核 | `panel.open` | `null`，插件接受打开。随后用通知 `panel.message`、`panel.close` |
| 插件 | `host.sendMessage` | `null` |
| 插件 | `host.panelMessage`、`host.closePanel` | `null`，前者在客户端可以接收时才返回 |
| 插件 | `host.request` | 按只读命令返回 `Snapshot`、`DelegationTree`、一帧 `StreamData`、`UsageRequestPage` 或 `UsageSummary` |

插件用通知 `progress { id, message }`、`view.changed { viewId?, sessionId? }`、`keepAlive { active, busy? }` 和 `log { level, message }` 报进度、视图变化、是否还有工作，以及日志。所有插件都可以发 `keepAlive`。`active: true` 让按需启动的插件保持运行，默认也让 daemon 算忙碌，退出或升级前会先问用户。只需保留状态时同时传 `busy: false`。发 `active: false` 同时解除保活和忙碌。请求发起方用 `$/cancelRequest { id }` 撤销，通知没有顶层 id。轮次钩子不设超时。钩子失败终止本轮，记 `TurnError.kind: "plugin"`。

`host.request` 只允许 `GetSnapshot`、`GetDelegationTree`、`Subscribe`，以及[查询用量](#查询用量)的两个命令。前三个可读当前绑定的会话及其本机委派树。主对话绑定的协调插件还可读该主对话的每个话题及话题的本机委派树，解绑即失去这项权限。协调插件用话题或话题所派任务的 ID 调用 `GetDelegationTree` 时，返回以话题为根的树。插件为某个任务显示面板或视图期间也能读取该任务及它派出的任务，查看主对话不授予话题读取权限。stdio 的 Subscribe 从 cursor 等下一帧，收到后用新 cursor 继续请求，碰到 SnapshotRequired 先取快照。客户端的 v4 流和 Credit 规则保持不变。

### 查询用量

声明 `contributes.usageHistory: true` 的插件可以用 `host.request` 发送 `ListUsageRequests` 和 `SummarizeUsage`，参数、返回值和保留上限同[客户端命令](v4.md#14-用量记录和更换上下文)。没有声明时返回 `PermissionDenied`。

```json
{"jsonrpc":"2.0","id":1,"method":"host.request","params":{"command":{"type":"SummarizeUsage","since":1790000000000,"groupBy":"model"}}}
```

查询范围是这台电脑上的全部会话，无需绑定，传 `sessionId` 只看一个会话。结果只有时间、模型、token 数、项目目录和各种 ID，不含对话内容。读取会话正文仍受绑定限制。

### 更换上下文

声明 `contributes.contextRefresh: true` 的插件，在绑定的会话[更换上下文](v4.md#14-用量记录和更换上下文)时收到 `context.collect { sessionId, scope?, maxTokens }`。用 `at` 或 `continueFrom` [开话题](topics.md#开话题)时，新话题可用的这类插件也会收到，包括[只读](topics.md#读取私有记忆和任务清单)提供的记忆和任务清单。`scope` 只发给内置插件，含义同 `tool.call`。

`entries` 按重要性从高到低排列，宿主从前往后放，放满为止。`omitted` 是插件自己没有列出的条数，`more` 用一句英文说明怎么读其余内容。单个插件最多约 4,000 token，全部插件合计最多约 8,000 token。插件报错、返回格式不符或 5 秒内没有回复时，宿主跳过它的内容并在条目中注明，不影响更换。

## 插件活动与唤醒

每次调用轮次钩子时，在所属会话写一个 `pluginActivity` 条目，显示为插件活动。`turn.starting`、`turn.ending` 对应 `turnStarting`、`turnEnding`，带当前 `turnId`。会话所属机记录活动，模型发起的插件工具调用仍用 `tool`。

- 发起请求时写 `ItemAdded`，含唯一条目 ID、`pluginId`、`phase` 和 `status: "running"`。按插件进程和 `progress.params.id` 匹配在途 RPC，每次用同一 ID 的 `ItemUpdated` 把 `message` 替换为最新文字，不拼接、不新增条目。
- 完成、失败或取消时整条更新为 `completed`、`failed` 或 `cancelled`，保留最新文字。没有进度则省略 `message`。忽略已结束请求的迟到通知。见[远端会话日志](../fixtures/events/remote-session.ndjson)。
- `contributes.coordinator: true` 声明协调角色，供内核判断是否应用[单会话设置](v4.md#super-agent-设置)和选择 [agent 审批](delegation.md#agent-审批)开关。插件没有审批权限，不能修改这两项设置。
- `session.bound` 传 `sessionId` 和 `projectRoot`。协调插件启动或重新绑定时，宿主先通知主对话，再逐个通知它已有的话题（含已归档话题）。新开话题时也通知一次。给协调插件的话题通知多带 `topicOf`，值为主对话 ID，`sessionId` 为话题 ID。插件应将话题归入对应主对话，按话题 ID 去重。此通知只授予读取权限，不将协调插件绑定到话题，也不允许它向话题发消息。
- `host.sendMessage` 传 `{ sessionId, text, unknownDelegationId? }`。宿主检查该插件已声明 `sessionMessages` 且直接绑定目标会话，不能凭委派树读取权限向子会话发消息。唤醒模板用英文，投递沿用回执唤醒路径。新开一轮时记 `Turn.origin { kind: "plugin", pluginId }`，用户输入和回执省略该字段。消息持久保存，重启后补发。`unknownDelegationId` 表示在提醒该会话直属的一条 `unknown` 委派，同一 revision 只送一次，送达前状态已恢复则作废。

见[双向 RPC](../fixtures/events/exchanges/plugin-rpc.ndjson)和[唤醒轮次](../fixtures/events/plugin-wake.ndjson)。

## 远端 Run

项目机 A 持有 Session、项目和事件日志。B 用自己的账号运行 harness，只保存 Run 和原生记录。desktop 只连 A，照常查看、续聊和审批。两端复用[已配对的出站连接](connection.md#关联-daemon)，只有 A 发起 peer 请求。B 沿原连接回复或推流。见 [Schema](../schema/v1/remote-run.schema.json)、[客户端样例](../fixtures/events/exchanges/remote-client.ndjson)和 [peer 样例](../fixtures/events/exchanges/remote-run.ndjson)。

| 方向 | 能力位 | 命令 | 成功结果 |
| --- | --- | --- | --- |
| 客户端 → A | remoteRun | ListRemoteRuntimes | RemoteRuntimes，汇总出站目标 |
| A → B | remoteRun | ListRemoteRuntimes | RemoteRuntimes，仅 B 本机 |
| 客户端 → A | inputCommands、remoteRun | ListCommands（远程执行） | CommandList，含 A 的 Tenon 和插件命令 |
| A → B | remoteRun | ListRemoteCommands | CommandList，仅远程可用的 Agent 命令和技能 |
| 本机客户端 → A | remoteRun | GetRemoteExecution、SetRemoteExecution | RemoteExecution |
| B → A | remoteRun | RemoteHostCall 推送 | A 通过 RemoteHostReply 分块回应 |
| A → B | remoteRun | RemoteHostReply | Ok |
| A → B | remoteRun | OpenRemoteRun | RemoteRun |
| A → B | remoteRun | WatchRemoteRun | Subscribed，随后 B 推 PeerStreamData |
| A → B | remoteRun | RemoteRunInput、ResolveRemoteCallback | Ok |

每条连接用 `negotiatePeerFeatures` 求交集。仅有 `plugins` 的旧端会忽略远端字段，客户端发送远端意图前也须确认 A 支持 `remoteRun`。缺能力报 `PeerUnsupported`，禁止退回本机或普通跨机委派。此能力不改变 Runtime 能力位或跨机委派握手。

### 选择和打开

1. `RemoteRuntimes.runtimes[]` 每项含 B 的 `peerId`、电脑名 `name`、完整 `runtime` 和 B 对 A 的机器档 `access`。A 核对身份，只汇总已启用的出站 peer。相同 Runtime ID 按 peerId 区分。目录只供选择，执行时重新授权。B 调整给 A 的机器档时，通过已协商 `remoteRun` 的连接只通知 A。A 向已读取目录的用户客户端推送同一条 `ListChanged { list: "remoteRuntimes" }`，客户端重读 `ListRemoteRuntimes`。
2. `CreateSession.remote`、`Handoff.remote` 和 `Session.remote` 共用 `{ peerId }`，表示在这台电脑上[远程执行](#远程执行)。创建和交接省略时目标为本机。普通交接在目标打开成功后才创建新会话，失败时不留下新会话或交接记录。Super Agent 主对话和话题原地切换，推送完整 `SessionUpdated`，回本机清除 remote。每次远端 Run 在 A 的日志里带 `Run.peerId`，历史 Run 保留原值。
3. A 发 `OpenRemoteRun`，携带 A 分配的 sessionId 和 runId、runtimeId、config、unattended、附件目录 attachments 和名称唯一的 MCP 工具清单 tools。B 禁止接受 A 指定的绝对路径或启动命令。成功回传 runId、nativeSessionId 和实际 permissionMode，无法映射的原生默认档记 `runtime-default`。
   A 可用 `builtinPluginTools` 标明其中哪些来自内置插件，以及协作不需要审批时的 `delegate`、`send_message`、`cancel`、`approve`。B 只在已注册的 `tools` 里识别这些名称，并且只放行这四个工具和自身认可的只读操作。省略时照常审批。此字段不改变 A 的调用权限。
4. B 按认证来源和 runId 查记录，复核所属会话、Runtime 及当前权限。B 须开启授权，打开 Run 还受发起会话和 Runtime 限制。用 `canUsePeerCommand` 先检查命令，A 按发起权限、B 按授权复核。打开、配置和发送时均须复核，禁止静默降档。关闭授权时 B 清退已有 Run。
5. 断线时 B 取消在途轮次，保留 Run 记录。A 本轮失败，不重发输入。下一次发送前 A 以新 runId 和 `resumeRunId` 指向的原 Run 续接。B 从同一来源的记录取原生会话标识，不能凭外部传入的原生 ID 打开会话。

### 后台工作和续写

轮次结束后仍在运行的命令和子任务留在 B 的原生会话里，由 B 沿原连接报告。三种事件不带 route，turnId 是命令所属或最近一轮。

- `BackgroundTool { item }`：首次出现在 TurnEnded 之前，登记这条命令，A 不把它当作随本轮结束。再次出现时带实际结果，可以晚于 TurnEnded，也可以落在后续轮次中间。
- `BackgroundChanged { running }`：B 上是否还有后台工作。A 据此写 `Session.background`。双方协商 `backgroundTasks` 后还附全量 `tasks`，A 写入 `Session.backgroundTasks`。子任务的路由默认等于任务 ID，不同时由 B 带 `childRoute`，A 关联 ChildStarted 并换成本机子会话 ID。停止单项用 `RemoteRunInput.input = { type: "stopBackgroundTask", taskId }`，沿用本连接的 Run 授权。任一端未支持时只用 running。`RemoteRun.stoppableBackground` 表示归档时关闭 Run 能一并停止后台命令和子会话。
- `Continued { text }`：该轮结束后原生端自己开始续写，text 是触发它的说明，可以为空。A 新开一轮，发带 `continues: true` 的 `send` 接着读，B 不向原生端发送输入，沿用已生效的配置。续写轮的审批、提问和取消与普通轮相同。A 已先开始用户的一轮时忽略这条通知，仍未读的续写由 B 在那一轮结束后再报告。

还有后台工作或未读的续写时，B 报告忙碌。断线、降权或关闭 Run 时 B 停止后台工作，A 把未结束的命令记为 `cancelled`，不重放续写。

### 远程执行

- B 在目录的 `remoteExecution` 标明驱动是否实现 `openRemote`，A 在 `remoteExecutionEnabled` 返回本机保存的开关。客户端按电脑和 Runtime 用 `GetRemoteExecution { peerId, runtimeId }` 读取，用 `SetRemoteExecution` 加 `enabled` 写入。默认关闭，开启须已启用出站、B 已授权且驱动支持。关闭时拒绝新建和交接到该远程执行目标，已打开的 Run 不受影响。
- B 按 Run 创建空占位目录。所有项目工具都经原连接执行，由 A 固定实际工作目录。打开期间可先用 project 批量取规则文件和技能目录下的 SKILL.md，规则路径可含通配符。`attachments` 是 A 保存用户附件的目录，`send` 和 `steer` 的 `images` 只带路径，由 B 经同一通道读取。审批沿用会话档位，后台子任务仍走原轮的 route。文件与命令均使用 A 的本机用户权限，允许绝对路径。
- [示例](../fixtures/events/exchanges/remote-exec.ndjson)中 B 推送 `RemoteHostCall { runId, callId, input }`，无需反向建连。普通工具的 input.type 为 read、resolve、write、glob、grep、exec、cancel 或 project。write 按 UTF-16 偏移 offset 顺序拼接 text，last 标记末块，expected 是原文件的 SHA-256，缺省表示预期文件不存在，A 核对不一致时返回 error，不写入。project 的 inside 与 rules 相同，但省略真实位置在项目外的文件。cancel 复用 exec 的 callId。read 带 `encoding: "base64"` 时返回二进制内容。resolve 返回解析符号链接后的路径。grep 的 `fileType`、`before`、`after`、`onlyMatching` 和 `multiline` 需要 A 装有 ripgrep。A 以 `RemoteHostReply { runId, callId, data }` 按序返回 chunk，命令输出带 stream，项目文件带 path。终态为 done（project 带 cwd、platform）、exit（code、cancelled、timedOut，信号退出省略 code）或 error（message）。
- 每帧含信封最多 1 MiB。文件和输出每次最多 8 MiB，按编码为 base64 之前的大小计算，命令限时默认 120 秒，最多 600 秒。连接断开或 Run 关闭后禁用通道，A 终止命令进程组，B 对在途写入和命令报告结果不明，不重放。
- 驱动也可以在 A 声明一个常驻进程。B 在打开 Run 时发 `{ type: "process" }`，不传程序名、参数、环境变量或权限。A 按本机注册的驱动和已固定的项目目录启动一次。A 先以 chunk 返回驱动的 UTF-8 初始化信息（最多 8 MiB），以 `{ type: "ready" }` 标志初始化完成。之后双方复用同一个 callId，B 发送 `{ type: "stdin", text }`，A 发 chunk 返回 stdout。每块 text 独立编码为 base64，最多 131072 字符，按到达顺序解码并拼接字节流。进程退出用 exit，失败用 error，cancel 主动关闭。每帧仍限 1 MiB。进程跟随 Run，父轮正常结束后继续可用，关闭或断线时 A 清理进程树。使用进程的驱动仅额外开放附件目录内的二进制读取。
- Codex 远程执行要求 A 装有支持 `exec-server --listen stdio` 的 Codex CLI，无需登录。A 的临时原生线程给出项目默认权限，`config/read` 给出启用的规则层。B 在隔离的 Codex 目录加载这些命令规则，复用 B 登录和模型服务。只支持文件凭据存储。A 的命名权限配置、托管限制等无法等效应用时拒绝启动。远程审批不提供写入 B 的持久授权。每轮只选 A 的环境，续接须重新绑定并回读确认。B 的回环 WebSocket 仅供本次 app-server 连接，A 不监听端口。原生执行协议由双方驱动处理，只对已授权的受信任电脑开启。

选用其他电脑上的 Agent 时，新建、交接、开启和发送用下列错误码说明原因，客户端按错误码显示文案。

| 错误码 | 原因 |
| --- | --- |
| `RemotePeerOutdated` | B 没有协商 `remoteRun`，需要升级 |
| `RemoteRuntimeUnavailable` | B 不再提供这个 Runtime，或它的驱动不支持远程执行 |
| `RemoteReadOnly` | B 是旧版，只授予只读档 |
| `RemoteFullAccessRequired` | B 是旧版，没有授予完全档 |
| `RemoteExecutionDisabled` | A 没有为这个 Runtime 开启远程执行 |
| `CodexRemoteCliMissing` | A 未安装 Codex CLI，安装即可，无需登录 |
| `CodexRemoteAuthStorageUnsupported` | B 的 Codex 未使用文件凭据存储 |
| `CodexRemotePermissionUnsupported` | 无法准确还原 A 的 Codex 权限配置，message 包含配置项名 |
| `CodexRemoteStartTimeout` | 远程 Codex 启动超时，需检查连接和两端 CLI |
| `CodexRemoteFailed` | 远程 Codex 启动时的其他错误 |

A 上的插件面板和视图照常拿到 A 的项目目录和会话的实际工作目录，与本机会话相同。

### 事件和回调

`WatchRemoteRun { runId }` 建立实时流。A 收到 `Subscribed` 后给 Credit，再发 `RemoteRunInput { runId, input }`。input.type 分别为 `configure`（config、unattended）、`send`（同一 Run 的 running Turn）、`steer`（turnId、text）、`cancel`（turnId）、`close`。插话等原生确认再回 Ok。若要先解除阻塞式提问，A 给插话带上唯一的 `steerId`，B 在原生端实际入队后立即回传带相同 `steerId` 的 InputAccepted。每条 `PeerStreamData` 消耗一份 Credit，复用 Unsubscribe、StreamEnd。

- `RemoteRunEvent { runId, turnId, route?, data }` 只在对应 Run 的流内有效。A 按流、Run 和轮次核对，映射驱动内 ID 并分配本机日志序号。data 传 ItemAdded、ItemUpdated、ItemDelta、UsageUpdated、InputAccepted、PlanModeExited 和 TurnEnded。无 `steerId` 的 InputAccepted 只用于主轮首条输入，执行端明确接收或拒收时才发，accepted 为布尔值。带 `steerId` 时 accepted 只能为 true，只确认对应插话入队。断线、超时或执行失败都不能推断拒收。条目限驱动输出，退出计划模式仅恢复先前权限。
- ItemAdded、ItemUpdated、ItemDelta、BackgroundTool、ChildStarted、ChildEnded 和 TurnEnded 放不进一帧时，B 将原 data 的 JSON 按码点切成多条 `OutputChunk { text, last }`。同一流内连续发送，turnId 和 route 不变，每段消耗一份 Credit。A 收到 last 为 true 的末段后拼接 text，按原事件校验，再交给本机处理。断线丢弃未收齐的内容。
- ChildStarted 和 ChildEnded 按 id 配对。原生子 agent 明细用 route 指向该 id，A 写入只读子会话。`watch: true` 表示驱动另有持续观察流，父轮结束后仍可传回明细和结果。父轮以驱动报告的 TurnEnded 为准，不另开轮。A 在发送前等待 turn.starting，在记录结束和交付回执前等待 turn.ending。
- `data.type = Callback` 时，`request.id` 是 Run 内唯一的 callbackId。approval 和 question 只传 pending 条目，附同轮的父工具 tool，审批可附 plan。A 沿用本机审批和问答规则，密文答案不落日志。toolCall 只传名称和参数。A 必须核对 OpenRemoteRun 时提供的工具清单、当前会话和 Run 的 MCP 权限与参数。项目根由 A 填入，命令在 A 的授权范围执行。
- A 发 `ResolveRemoteCallback { runId, callbackId, result }`。result.type 对应 approval（decision）、question（answer）或 toolCall（text、可选 isError）。B 按认证来源取仍在等待的回调，用 `canResolveRemoteCallback` 核对 Run、ID、类型和选项，再核对驱动原生限制。原生撤销用 CallbackCancelled，撤销、已答或过期的回调不能再答。B 不能借回调发送通用命令。
