# 插件宿主协议

客户端与 daemon 用 v4 的 `Hello.features.plugins`、`Welcome.features.plugins` 协商。双方都为 true 才发送插件命令、推送和建会话时的插件绑定。未协商时保持原有会话行为。插件清单和 stdio RPC 各有独立入口，均不作为 v4 命令发送。

## 安装与使用

1. 本机用户用 `InspectPlugin { path }` 预览本地目录。只读 `tenon-plugin.json` 和目录内容，不运行代码。`PluginPreview` 返回完整清单、目录摘要 `digest` 和绑定时的估算注入量 `estimatedTokens`。贡献就是权限声明，预览和安装遇到未知贡献均拒绝。
2. 确认后用 `InstallPlugin { path, digest, link? }` 安装。宿主复核摘要，内容变化时重新预览。默认复制，显式 `link: true` 才链接。安装后默认停用，跨机开关默认关闭。仅本机用户可安装、启停和移除。
3. `SetPluginEnabled { pluginId, enabled, peer? }` 启停插件，失败后再次启用可重试。`PluginInfo` 含清单、两个开关和进程状态。每个启用的插件运行一个 Node 子进程。未声明 `restart` 时不自动重启，声明后在 `windowSec` 秒内最多重启 `max` 次。
4. `ListPlugins` 和 `GetPluginView` 的 `subscribe` 沿用 [Runtime 目录订阅](compatibility.md#请求与流)。`PluginUpdated { pluginId, plugin? }` 整项替换，省略 plugin 表示移除。`PluginViewChanged { pluginId }` 提示重新读取该插件的列表。动作由清单声明，`InvokePluginAction.values` 按字段 ID 传值。宿主核对文本、布尔、枚举值或宿主提供的选择器 ID，客户端原生渲染。
5. `CreateSession.plugins` 和 `Session.plugins` 可选，缺省无绑定。`SetSessionPlugins` 在轮次之间整体替换，空列表解除全部绑定。每个插件 ID 只出现一次，`autoApprove` 明确填写，默认关闭。工具集变化时按需换 Run 续接。
6. `CallPluginTool { name, arguments }` 仅供 MCP 门面调用。宿主按 `Hello.mcp` 绑定的会话、Run 和当前启用的工具表核对路由和输入，项目根由宿主填写。停用或未绑定时不注入。说明在新原生上下文首轮前发送一次。`SessionInjections.items[].source` 记为 `plugin:<id>`，说明按原文、工具逐项按紧凑 JSON 的码点数除以 4 向上取整后相加。

见[插件管理样例](../fixtures/events/exchanges/plugins.ndjson)、[门面调用](../fixtures/events/exchanges/plugin-tool.ndjson)和[完整清单](../fixtures/valid/plugin-manifest.json)。

## 子进程

`@tenonade/protocol/plugin-manifest` 导出 `PluginManifest` 和 `decodePluginManifest`。宿主还要验证入口实际位于安装目录内。`@tenonade/protocol/plugin-rpc` 导出 `PluginRpcMessage`、`decodePluginRpc` 和 `checkPluginRpcResult`。每行一个 JSON-RPC 2.0 对象，单帧最多 1 MiB。收端按方向和在途 ID 匹配回复，成功时调用 `checkPluginRpcResult(request, result)` 核对原方法。失败返回 `error { code, message }`。

| 发起方 | 请求 | 成功结果 |
| --- | --- | --- |
| 内核 | `initialize`、`shutdown`、`session.bound` | `null` |
| 内核 | `workspace.prepare`、`workspace.resolve` | `{ workspaceKey }`、`{ cwd }`，宿主核对 cwd 在插件数据目录内 |
| 内核 | `turn.starting`、`turn.ending` | `null`，分别在送给模型前、记录 TurnEnded 前等待 |
| 内核 | `tool.call`、`action.invoke`、`view.get` | `PluginToolResult`、`PluginActionResult`、`{ items }` |
| 内核 | `approval.review` | `{ decision: "allowOnce", reason }` 或 `{ decision: "pass", reason? }` |
| 插件 | `host.sendMessage` | `null` |
| 插件 | `host.request` | 按只读命令返回 `Snapshot`、`DelegationTree` 或一帧 `StreamData` |
| 插件 / 内核 | `host.peerRequest` / `peer.request` | `{ payload }`，来源由宿主从认证连接取得 |

插件用通知 `progress { id, message }`、`view.changed {}` 和 `log { level, message }` 报进度、视图变化和日志。请求发起方用 `$/cancelRequest { id }` 撤销，通知没有顶层 id。准备工作区、轮次钩子和代批均不设超时。钩子失败终止本轮，记 `TurnError.kind: "plugin"`。

`host.request` 只允许 `GetSnapshot`、`GetDelegationTree`、`Subscribe`。宿主按当前绑定及委派树过滤。stdio 的 Subscribe 从 cursor 等下一帧，收到后用新 cursor 继续请求，碰到 SnapshotRequired 先取快照。客户端的 v4 流和 Credit 规则保持不变。

## 代批与唤醒

- 审批卡立即可见。仅对开启代批的绑定根会话下的委派会话调用钩子，排除根自身和无人值守会话。只接收选项包含 `allowOnce` 的待答审批。提问、密文、MCP 表单和 URL 交给人。
- `reviewingPlugin` 记录判断中的插件 ID。人先回答、开启无人值守、关闭代批、停用插件或取消本轮时，宿主撤销请求并丢弃迟到回复。判断结束清除该字段。`pass` 交给人。允许一次时记 `decision: "allowOnce"`、`decidedBy: "plugin"` 和 `decidedByPlugin { pluginId, reason }`。
- `host.sendMessage` 只传 `{ sessionId, text }`。宿主检查该插件已声明 `sessionMessages` 且直接绑定目标会话，不能凭委派树读取权限向子会话发消息。投递沿用回执唤醒路径。新开一轮时记 `Turn.origin { kind: "plugin", pluginId }`，用户输入和回执省略该字段。

见[双向 RPC](../fixtures/events/exchanges/plugin-rpc.ndjson)、[代批记录](../fixtures/events/plugin-approval.ndjson)和[唤醒轮次](../fixtures/events/plugin-wake.ndjson)。
