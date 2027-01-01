# 业务协议 v4 兼容规则

业务协议只协商 **v4**。v3 的 `Delegate` 缺少必填的子会话授权 `canDelegate`，无法推断发起方的选择。v4 的 `Session` 也必须返回实际授权，`CreateSession` 可省略项目。按下文的演进规则升号。项目尚未发布，旧端同步升级，不提供双读或迁移。字段、状态和执行边界见 [v4 契约](v4.md)。

会话沿用[事件 v2 的条目模型](events.md)，连接格式继续使用 v1。`schema/v1/` 是物理目录名，保留它以稳定引用和包内路径。两者都不决定业务协商版本。

客户端和 daemon 可以独立升级。一个版本内，旧读端能继续处理它认识的内容，新读端也要接受旧写端产生的数据。

## 握手

本机 Unix socket 直接从 `Hello` 开始。局域网先按[连接层 v1](connection.md)认证身份，`ClientHello.versions` 复用相同的协议版本区间，交集为空时返回 `ConnectionReject` 且 `reason` 为 `version`。认证成功后仍在加密通道内完成以下握手。

1. 客户端在 `Hello.versions` 里给出支持的闭区间 `{ min, max }`。版本号必须是正的安全整数，且 `min <= max`。当前实现支持 `[4, 4]`。
2. daemon 的下界和客户端的下界取较大值，上界取较小值。若下界大于上界，返回带本方区间和原因的 `Reject`，停止本次连接。交集非空就把交集上界写进 `Welcome.version`，同时返回 daemon 的完整区间。
3. 客户端用自己发送的区间和返回的区间重新计算，验证所选版本。双方确认前不发业务消息。区间非法或选择不一致时终止握手。单条 `Welcome` 的解码只能核对 daemon 自己声明的范围。

例如客户端支持 1 到 3，daemon 支持 2 到 5，双方使用 3。若 daemon 只支持 4 到 5，握手被拒绝。区间只在端点处相交也能连接。

### daemon 版本

`Welcome.daemon` 可选，供客户端显示这台电脑的 Tenon 版本，无需协商。它不代表授权，也不表示能远程更新，后者看 [`remoteUpdate`](#v4-远程更新)。

- `version` 是 daemon 的完整版本号，如 `0.2.0-alpha.2+7ca6b8e217a6`。
- `install` 为 `app` 表示随完整 Tenon App 安装，`standalone` 表示单独安装的后台服务。从源码运行或无法判断时省略。
- 旧 daemon 不带 `daemon`，客户端视为未知。旧客户端忽略它。
- v4 内不给 `install` 增加新值。`Welcome` 没有列表可隔离陌生枚举值，认识 `install` 的客户端会丢弃整条消息，握手无法完成。需要区分新的安装方式时省略 `install`，另加可选字段。

### v4 插件能力

客户端和 daemon 复用 `Hello.features` 与 `Welcome.features`，通过 `negotiatePeerFeatures` 对 `plugins` 求交集。仅双方显式开启时使用[插件协议](plugins.md)。此位独立于跨机委派与 Runtime 能力。插件清单独立校验，未知权限不能在预览时被过滤。

`pluginPanels` 按连接取交集，且要求 `plugins`。协商后才能发送 `GetPluginAsset`、`OpenPluginPanel`、`PluginPanelMessage` 和 `ClosePluginPanel`。已配对的远端客户端可以使用。见[写一个面板插件](plugin-panels.md#给客户端实现者)。

[远端 Run](plugins.md#远端-run)用 `remoteRun`。客户端到 A 也用它识别远端目录、创建和交接。此能力不改变下列跨机委派的四项条件。

### v4 会话协作

`sessionCollaboration` 按连接取交集。客户端发送 `SendTurn.references`、`DecideDelegation`、项目集合 `SessionPlugin.projectIds` 和跨机来源项目 `sourceProjectId` 前须确认此能力。绑定插件仍要求 `plugins`。MCP 回读用 `ReadReference`，给认识的会话发消息用 `SendSessionMessage`，两者只在本机 socket 上使用。跨机委派携带 `parentContext.authorizedMode` 时，A、B 也要协商此位。缺少支持时拒绝该操作，以免旧端忽略引用或授权。`SteerTurn` 带 `references` 或 `remoteReferences` 前还须确认 `steerReferences`，后者同时要求 `remoteProjects`。见[会话协作样例](../fixtures/events/exchanges/session-collaboration.ndjson)。

### v4 跳过提问

仅本机或配对的用户客户端协商 `questionSkipping`，双方都支持才可发送 `SkipQuestion`，或在 `SendTurn`、`SteerTurn` 中带 `skipQuestions`。统一提问卡仍要求 `questionBatches`。原生问题还要看条目的 `canSkip`。旧端忽略可选字段，跳过的原生问题按已失效处理，仍能清掉待办。远端 Run 只有原回调声明 `canSkip` 时才接受 `questionSkipped` 结果。见[交互样例](../fixtures/events/exchanges/question-skip.ndjson)。

### v4 附件

`sessionImages` 只供本机或配对的用户客户端协商。取交集后可用 `ReadSessionImage` 按需读取[对话图片](events.md#对话图片)。MCP 和 daemon 间连接不开放。旧端保留文件链接。`ReadSessionImage.replyId` 是可选的查找提示，省略时沿用原来按路径读取工作目录内图片的规则。旧 daemon 忽略该字段，仍会拒绝目录外的路径。

`attachments` 按连接取交集，独立于 Runtime 的 `imageInput`。客户端确认此位后才能使用 `UploadAttachment`、`ReadAttachment`，或在 `SendTurn`、`SteerTurn` 中携带 `attachments`。MCP 和 daemon 间的连接不开放这些操作。规则见[附件](events.md#附件)。

### v4 运行 HTML

`artifactFiles` 仅对本机或已配对的用户客户端开放。MCP、daemon 间连接和基础中继（`ordinary`）不开放。双方都显式开启后，客户端才能发送 [`ReadArtifactFile`](v4.md#按需读取-html-和资源文件) 读取 `source: "file"`。旧端缺省关闭，保留静态文件预览，不发送 [`artifactFile` 链接](plugin-panels.md#运行-html)。

### v4 工作台

`unifiedWorkbench` 是[待办和产物](v4.md#工作台)共用的协议能力，按连接取交集，缺省关闭。它只表示实现支持，工作台插件仍由存放内容的电脑控制。旧位 `workbench`、`artifacts` 不能代替它。MCP 和基础中继（`ordinary`）不开放这项能力。

- 本机或已配对的用户客户端协商成功后才能使用待办和产物管理命令、笔记预览和保存、`TodoUpdated`、`ArtifactUpdated` 和工作台引用。读取 `source: "artifact"` 的快照还须协商 `artifactFiles`。只协商到 `artifactFiles` 时仍可读取 `source: "file"` 的实时文件。
- 有控制权的 App 通过 `UploadArtifactFile` 和 `ImportArtifact` 导入新产物，只需协商 `unifiedWorkbench`。daemon 间的 `UploadArtifactFile` 只用于给已有产物发布版本，仍须同时协商 `resourceAccess`。正反向共享命令都不含 `ImportArtifact`。
- [跨电脑使用工作台](v4.md#跨电脑使用工作台)的每段连接都要同时协商 `unifiedWorkbench` 和 `resourceAccess`。包括客户端发送带 `source` 的工作台引用、`GetTodo`、`ImportTodo`，以及已认证 daemon 间正向的工作台共享命令和反向的 `PeerCall`、`PeerReply`。daemon 间只开放共享命令，不开放客户端管理命令。旧端可能忽略 `UpdateTodo.artifactId`，也不理解 `UseArtifact`。能力不足时不试发，不把“开始做”降级成普通提及。
- `resourceAccess` 独立于工作台插件开关，MCP 和基础中继不开放。`ListRemoteProjects { linked: true }` 和反向 `ReadPeerSession` 只需 `resourceAccess`，正向 `ReadPeerSession` 只需 `remoteProjects`。

给旧端返回轮次、回放、快照和实时事件时，未协商 `unifiedWorkbench` 就省略工作台引用，未协商 `resourceAccess` 就省略带 `source` 的引用。保留其他引用，数组为空就省略字段。过滤前用“开始做”的待办标题补齐空的 `Turn.text` 和 `userMessage.text`。跨机工作台不可用时，省略指向其他电脑的待办或产物卡片。待办关联的产物在其他电脑上时，省略整个 `TodoSummary.artifact`，不能只去掉来源让旧端按本机 ID 打开。卡片全被过滤的事件用 `unknown-event` 保留序号。

历史消息仍可解码旧笔记引用，保留正文，不把旧笔记 ID 当作产物 ID。新请求的工作台引用只接受 `todo` 和 `artifact`。旧页面卡片仍用 `html`，不认识的卡片按未知条目规则处理。

### v4 读取日志

`logExport` 按连接取交集，独立于 `logManagement`。仅本机和已配对的用户客户端可用，MCP 和 daemon 间的连接不开放。日志已脱敏且有大小上限，普通中继（`ordinary`）也允许。协商后才能发送无参数的 `ReadLogs`，未协商时跳过该机日志。返回单帧 `LogData`，详见[日志](v4.md#日志)和[交互样例](../fixtures/events/exchanges/desktop.ndjson)。

### v4 任务管理

`sessionWorktree` 仅供本机和已配对的用户客户端协商。双方支持后才能发送 `ListWorktreeBranches` 或在 `CreateSession` 中附带 `worktree`。开启工作树的请求不能降级到原目录，即使重连也要复核能力。见[工作树样例](../fixtures/events/exchanges/session-worktree.ndjson)。

`sessionManagement` 按连接取交集。客户端确认此位后才能使用 `UpdateSession`、`AddProject`、`ListSessions.includeArchived`，或在 `ListSessions`、`ListProjects` 中传 `subscribe`。MCP 和 daemon 间的连接不开放这些操作。规则见[任务管理](v4.md#10-任务管理)。

`sessionDeletion` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后才能发送 `DeleteSession`（永久删除 Super Agent 及其名下全部话题和本机派出的任务，返回 `SessionDeleted`），也才会收到连接级通知 `SessionsDeleted`。未协商的旧客户端仍通过 `ListChanged` 刷新会话列表。

`backgroundTasks` 按连接取交集。只有协商后才能发送 `StopBackgroundTask` 或远端 Run 的 `stopBackgroundTask` 输入。读取可选的 `Session.backgroundTasks` 无需协商。旧读端忽略它，旧写端只给 `background` 时不显示停止入口。

读取 `Session.background` 和 `Snapshot.lastTurnEndedSeq` 无需协商。旧客户端忽略它们，归档遇到 `BackgroundRunning` 会收到普通命令错误。只有收到这个错误并经用户确认后才发送 `UpdateSession.stopBackground`。旧 daemon 不会返回该错误，沿用原归档行为。

### v4 导入外部对话

`sessionImport` 仅供本机和已配对的用户客户端按连接取交集。缺省时隐藏入口。客户端传已登记的非 scratch 项目 ID，daemon 按最近活动时间降序列出项目目录与同仓其他工作树内相同相对目录的对话，不包含下级目录。时间为 Unix 毫秒，分支取当前值，分离 HEAD 时省略。读取失败的 Runtime 只列在 `failedRuntimeIds`，不影响其他结果。

导入传原项目 ID、Runtime ID 和原生会话 ID，daemon 重新核对范围，按原目录登记项目，保留历史并接续原会话。已归档的导入会话再次导入会恢复。可选字段 `Session.importedRunId` 标识历史 Run。客户端在快照和回放中把该 Run 的轮次视为已读，不发通知，后续 Run 照常处理。见[交互样例](../fixtures/events/exchanges/session-import.ndjson)。

### v4 会话活动摘要

`sessionActivity` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后 `ListSessionsResult` 带 `activities`，`ListSessions.subscribe` 另推 `ActivityUpdated`。没有新命令和新参数。`subscribe` 仍要求 `sessionManagement`。未协商时响应不带 `activities`，也收不到这类推送。规则见[活动摘要](v4.md#活动摘要)。

### v4 按需订阅

`sessionOverview` 按连接取交集，同时具备 `sessionActivity` 时才使用。仅向本机和已配对的用户客户端开放。摘要会增加委派状态和模型缓存时间，活动推送可带实时提示。没有协商到时保持原来的订阅方式。见[活动摘要](v4.md#活动摘要)。

### v4 已读同步

`readSync` 按连接取交集，本机和已配对的用户客户端均可用，包括普通中继。MCP 和 daemon 间的连接不开放。`UpdateSession` 带 `readSeq`（包括 `null`）须同时协商 `sessionManagement` 和 `readSync`，否则返回 `PeerUnsupported`。

读取 `Session.readSeq` 和 `ActivitySummary.endedSeq` 无需协商 `readSync`，旧客户端忽略这两个字段。活动摘要仍要求 `sessionActivity`。没有共享记录时沿用客户端本机记录，见[已读同步](v4.md#已读同步)。

### v4 置顶、稍后提醒和分组

`sessionOrganization` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后才能发送 `UpdateGroup`，或在 `UpdateSession` 中带 `pin`、`snoozedUntil`、`group`，在 `UpdateProject` 中带 `group`，在 `SetSuperAgentSettings` 中带 `avatar`，以及发送 `ReadAvatar`。同时协商 `sessionActivity` 时，`ActivitySummary` 才带 `text`，也才会因 `text` 变化而推送。`UpdateSession`、`UpdateProject` 和 `SetSuperAgentSettings` 原有的 `sessionManagement`、`displaySettings`、`superAgentSettings` 要求不变。规则见[置顶、稍后提醒和分组](v4.md#置顶稍后提醒和分组)、[Super Agent 头像](v4.md#super-agent-头像)和[活动摘要](v4.md#活动摘要)，样例见[交互样例](../fixtures/events/exchanges/session-organization.ndjson)。

读取 `Session.pin`、`Session.snoozedUntil`、`Session.group`、`Project.group` 和 `superAgentSettings.avatar` 无需协商，旧客户端忽略它们。不能跳过检查直接试发：旧 daemon 会忽略 `UpdateSession` 和 `SetSuperAgentSettings` 的新字段并返回成功，实际没有保存。

`pinned` 保留原来的读写方式，含义固定为全局置顶：

| 组合 | 行为 |
| --- | --- |
| 旧客户端读新 daemon | 只有全局置顶的 `pinned` 为 true，电脑和项目置顶显示为没有置顶 |
| 旧客户端写新 daemon | `pinned: true` 设为全局置顶，替换原有的置顶。`pinned: false` 取消任何一种置顶 |
| 新客户端读旧数据或旧 daemon | 有 `pinned: true` 而没有 `pin` 时按全局置顶处理，置顶时间未知，排在有时间的后面 |
| 新客户端写旧 daemon | 只提供全局置顶，用 `pinned` 读写。不显示稍后提醒和分组的入口 |

v4 内不给 `pin.scope` 和 `avatar.type` 增加新值，否则旧客户端会从列表里丢弃整个会话。增加内置形象只是新的 `name`，不受影响。

### v4 搭档

`partners` 按连接取交集，本机和已配对的用户客户端均可用，不向 daemon 间的连接开放。协商后才能发送 `ListPartners`、`SavePartner`、`RemovePartner`，在 `Delegate` 中带 `partnerId`，在 `SendTurn`、`SteerTurn` 或 `OpenTopic.message` 中带 `partners`，也才会收到 `PartnersUpdated`。MCP 连接只能列出（含提示词）和派活，不能保存、删除或带 `partners`。不能跳过检查直接试发：旧 daemon 会忽略 `Delegate.partnerId`，按没有搭档的配置派出，也会忽略 `partners`，不给授权。规则见[搭档](v4.md#搭档)，样例见[交互样例](../fixtures/events/exchanges/partners.ndjson)。

读取 `Session.partner`、`Delegation.partner`、`Turn.partners`、`userMessage.partners` 和 `SessionInjections.partnerToolsEnabled` 无需协商，旧客户端忽略它们。

`canDelegate=false` 的会话派给 `@` 过的搭档后，委派树里会出现上级未获授权的节点，它带 `partner` 且自身 `canDelegate` 为 false。不支持搭档的旧版会拒绝解码这样的树。

### v4 项目头像

`projectAvatars` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后才能在 `UpdateProject` 中带 `avatar` 或 `color`，以及发送 `ReadProjectAvatar`。`UpdateProject` 原有的 `displaySettings` 要求不变。规则见[项目头像](v4.md#项目头像)。

- 读取 `Project.avatar` 和 `Project.color` 无需协商，旧客户端忽略它们，显示默认图标。
- 不能跳过检查直接试发：旧 daemon 会忽略新字段并返回成功，实际没有保存。对方不支持时只提供 `icon`。
- 旧客户端设置 `icon` 时，新 daemon 同样清掉 `avatar`。
- 头像放在新字段里，没有给 `DisplayIcon` 增加类型，因为旧客户端会从列表里丢弃整个项目。v4 内也不给 `Project.avatar.type` 增加新值。

### v4 派任务时指定分组

`delegationGroups` 支持[指定对话分组](delegation.md#指定对话分组)，按连接分别取交集。

- 客户端和 MCP 门面到 A：`Delegate.group`。未协商时报 `PeerUnsupported`。
- A 的 daemon 到 B：`ListPeerGroups` 和 `AcceptRemoteDelegation.group`。B 不支持时，A 照常派出，不带分组，并在 `Delegation.ungroupedReason` 里说明。

`Delegation.group` 和 `Delegation.ungroupedReason` 是可忽略的可选字段，读取无需协商。

### v4 分页快照

`snapshotPaging` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后 `GetSnapshot` 可带 `limit` 和 `before`，结果可带 `before`、`outsideItems` 和 `truncatedItems`。未协商时传 `limit` 报 `PeerUnsupported`。不传 `limit` 时返回整份快照，与是否协商无关。协商后 `SnapshotRequired` 的条件也不同，见[请求与流](#请求与流)。插件的 `host.request` 忽略这两个参数。规则见[分页](events.md#分页)。

### v4 心跳

`heartbeat` 按连接取交集，向已配对的用户客户端和其他电脑的 daemon 开放，本机 Unix socket 和 MCP 不开放。协商后客户端（daemon 之间是拨号的一方）发送 `Ping`，daemon 回应 `Pong`，双方按[心跳](#心跳)的规则判断断线。未协商时不能发送这两种消息。

### v4 主机地址

`hostRoutes` 按连接取交集，向已配对的用户客户端和其他电脑的 daemon 开放，直连和经 relay 均可，本机 Unix socket 和 MCP 不开放。协商后 daemon 在 `Welcome` 之后立即发送 `HostRoutes`，内容变化时再发。没有新命令，无需订阅，不消耗 Credit。未协商时收不到此消息。`relay.stunAddress` 可选，不另设能力位：旧 daemon 不发，客户端改用 relay 主机名；旧客户端忽略它，仍用主机名。规则见[更新主机地址](connection.md#更新主机地址)，样例见[交互样例](../fixtures/events/exchanges/host-routes.ndjson)。

### v4 其他电脑的 relay

`peerRelay` 按连接取交集，只在本机 Unix socket 上向用户客户端和 CLI 开放，表示本机 daemon 能保存并使用其他电脑的 relay。由发送 `RegisterPeerTarget` 的一方检查，协商后才能带 `relay` 或让 `addresses` 为空。它与管理本机 relay 的 `relayControl` 无关。规则见[登记地址和 relay](connection.md#登记地址和-relay)，样例见[交互样例](../fixtures/events/exchanges/peer-relay.ndjson)。

daemon 之间不看这一位，用 `hostRoutes` 和 `heartbeat`。各版本混用时，已有的配对和直连都不受影响：

| 组合 | 行为 |
| --- | --- |
| 新桌面端，本机旧 daemon | 有地址时只发地址，不带 `relay`。没有地址时不发送，保留待登记的内容和 daemon 已有的登记，提示升级本机 daemon。升级后重新登记一次，补上 relay |
| 旧桌面端，本机新 daemon | 旧桌面端只发地址。连接没有协商 `peerRelay` 时，省略 `relay` 不代表 B 没开，daemon 只替换地址，保留已保存的 relay |
| A 新，B 旧 | 协商不到 `hostRoutes`，A 收不到推送，沿用已登记的地址和 relay，由桌面端登记更新。也协商不到 `heartbeat`，A 不发 `Ping`，经 relay 时断线发现得较慢 |
| A 旧，B 新 | A 没有声明 `hostRoutes` 和 `heartbeat`，B 不发送 `HostRoutes`，也不按心跳超时断开 |

不能跳过检查直接试发。旧 daemon 会忽略 `relay`，但把空的 `addresses` 当成格式错误，断开本机连接。旧的 A 收到没有协商的 `HostRoutes` 也会断开。

### v4 官方辅助直连

`directAssist` 按连接协商。本机 Unix socket（不含 MCP）可以调用 `GetDirectAssist`、`SetDirectAssist`。已配对用户连接即使协商到此能力也没有管理权限，同时协商 `hostRoutes` 和 `directChannel` 才会收到专用信令路由。委派连接不开放。旧端保留原有连接方式。详见[官方辅助直连](connection.md#官方辅助直连)。

### v4 WebRTC 直连

`directChannel` 按连接取交集，只向已配对的用户客户端开放，直连、经 relay 和已有的 WebRTC 连接均可，本机 Unix socket、MCP 和 daemon 间的连接不开放。协商后才能发送 `OpenDirectChannel`。规则见 [WebRTC 直连](connection.md#webrtc-直连)，样例见[交互样例](../fixtures/events/exchanges/direct-channel.ndjson)。

### v4 远程更新

`remoteUpdate` 按连接取交集，本机和已配对的用户客户端均可用，直连、经 relay 和 WebRTC 均可，不向 MCP 或 daemon 间的连接开放。协商后才能发送 `GetUpdateStatus` 和 `StartUpdate`。未协商时客户端不显示更新入口，连接和其他功能照常。规则见[更新电脑](v4.md#更新电脑)，样例见[交互样例](../fixtures/events/exchanges/remote-update.ndjson)。

- `StartUpdate` 里的下载地址、校验值、文件等未声明字段按[演进与解码](#演进与解码)忽略，解码后不存在，不会报错。`targetVersion` 不是发布版本格式时拒绝整条命令。
- v4 内不给 `component`、`install`、`phase` 和 `result` 增加新值。响应里没有列表可隔离陌生枚举值，旧客户端会丢弃整条响应。新的失败情形用 `failed` 加 `message`，需要程序区分时另加可选字段。
- `blockedReason` 是开放的字符串，可以增加新值。客户端遇到不认识的值，按不能更新处理。

### v4 relay 管理

`relayControl` 按连接取交集，只在本机 Unix socket 上开放。协商后才能发送 `GetRelayStatus` 和 `SetRelay`。规则见 [relay](v4.md#relay)，样例见[交互样例](../fixtures/events/exchanges/relay.ndjson)。

仅本机用户连接协商 `relayControl` 及 `relayEnrollment` 后可指定 `SetRelay.autoIssue`、`claimCode` 或发送 `ExportRelayKey`。未协商时保留旧的基础和手填密钥流程。见[交互样例](../fixtures/events/exchanges/relay-enrollment.ndjson)。

### v4 多电脑和自动命名

每条连接分别协商以下能力。已存在的 `Project` 和 `Session` 新增的只读字段均可省略，读取它们无需新能力。见[桌面端交互样例](../fixtures/events/exchanges/desktop.ndjson)。

- `lanControl` 允许在本机 Unix socket 使用 `SetLanEnabled`，其余 LAN 管理命令维持原调用条件。
- `projectSetup` 按连接取交集，仅本机和已配对用户连接可协商，基础中继、MCP 和委派连接禁用。创建目录和预览还要求 `projectDirectories`。首次登记携带设置和更新头像来源、背景形状、文字渐变或图片衬底分别沿用显示、头像、项目插件的授权要求。读取可选的 `Project.avatarShape`、`Project.avatarNoBackground`、`Project.letterColor` 和 `Project.imageBackground` 无需协商。未协商时不得发送新增命令或设置，仍可按旧方式添加单个目录和读取头像。
- `avatarNoBackground` 按连接取交集，开放范围同 `projectSetup`，且要求同时协商 `projectSetup`、`projectDirectories`、`projectAvatars` 和 `displaySettings`。协商后才在 `AddProject.settings` 和 `UpdateProject` 中发送 `avatarNoBackground`。旧端忽略 `Project.avatarNoBackground`，仍按 `avatarShape` 显示。
- `projectDirectories` 支持用户客户端用 `ListDirectory` 选择文件夹。远端 `AddProject` 同时要求此位及 `sessionManagement`，本机添加仍只要求后者。
- `assistSettings` 支持用户客户端读写所连 daemon 的自动命名设置。
- `inputSuggestions` 支持用户客户端拉取 `SuggestInput`。读写 `suggestion` 还要求 `assistSettings`。未协商到 `inputSuggestions` 时只读写 `title`，不能向旧端发送只含 `suggestion` 的设置命令。
- `instructionSettings` 支持用户客户端用 `GetInstructionSettings` 和 `SetInstructionSettings` 读写所连 daemon 的基础说明开关。
- `proxySettings` 支持用户客户端用 `GetProxySettings` 和 `SetProxySettings` 读写所连 daemon 的系统代理开关。
- `inputCommands` 支持 `ListCommands`，`fileSearch` 支持 `SearchFiles`，`messageSearch` 支持 `SearchMessages`。
- `projectRemoval` 支持 `RemoveProject`。远端调用沿用 `AddProject` 的权限，只需已配对。
- `daemonControl` 支持 `GetDaemonStatus` 和 `StopDaemon`，只在本机连接上协商。Windows 本机 CLI 确认中断时可以传 `StopDaemon.forcePid`，旧版忽略该字段，忙时仍拒绝停止。
- `logManagement` 支持 `GetLogStatus`、`SetTestLogging` 和 `ClearLogs`。本机和已配对的用户客户端均可用，无需 `daemonControl`。
- `displaySettings` 支持 `UpdateDevice`、`UpdateProject` 和连接级通知 `DeviceUpdated`。本机和已配对的用户客户端均可用。`Device.icon` 和 `Project.icon` 可省略，读取无需协商。项目列表订阅仍使用 `sessionManagement`。

- `builtinPlugins` 支持[内置插件](plugins.md#内置插件与项目范围)的逐会话绑定和 `SetPluginEnabled.autoBind`，并允许已配对的用户远程启停内置插件。还要求 `plugins`。未协商到此位时不能发送 `autoBind` 或远程启停。

这些能力均不向 MCP 或 daemon 间的连接开放。

### v4 结果提交

`resultSubmission` 按 MCP 门面到 daemon 的连接取交集，确认后才列出 `submit_result` 和发送 `SubmitResult`。用户客户端和 daemon 间的连接不能发送此命令。`DelegationReceipt.summary`、`delegatedFrom.submitResult` 和 `AcceptRemoteDelegation.submitResult` 是可忽略的可选字段，无需协商。规则见[结果摘要](delegation.md#结果摘要)。

### v4 常用模型

`projectPlugins` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后才能在 `UpdateProject` 中带 `pluginIds`，仍要求 `plugins` 和 `displaySettings`。旧 daemon 会忽略该字段并返回成功，所以不能直接试发。读取 `Project.pluginIds` 无需协商，旧客户端忽略它。规则见[内置插件与项目范围](plugins.md#内置插件与项目范围)。

`favoriteModels` 按连接取交集，本机和已配对的用户客户端均可用，不向 MCP 或 daemon 间的连接开放。协商后才能发送 `SetFavoriteModels`。读取 `Runtime.favoriteModelIds` 无需协商，旧客户端忽略它。规则见[配置随新一轮生效](events.md#配置随新一轮生效)。

### v4 用量记录和更换上下文

`usageHistory` 支持用户客户端使用 `ListUsageRequests` 和 `SummarizeUsage`。`contextRefresh` 支持 `RefreshContext`、`GetContextStatus`、`GetContextSettings` 和 `SetContextSettings`。两项按连接分别取交集，不向 MCP 或 daemon 间的连接开放。插件进程按[清单声明](plugins.md#查询用量)查询用量，不看此位。`UsageUpdated` 新增的字段和 `contextRefresh` 条目无需协商。规则见[用量记录和更换上下文](v4.md#14-用量记录和更换上下文)。

### v4 其他电脑的项目和会话

`remoteProjects` 按连接分别取交集。

- 客户端、CLI 和会话工具到 daemon：`ListRemoteProjects`、`SessionPlugin.remoteProjects`、`SendTurn.remoteReferences` 和 `ListDelegationTargets.projectId`。
- A 的 daemon 主动连接 B 时使用 `ListPeerProjects`、`ListPeerSessions`、`ReadPeerSession` 和 `ResolveDelegationTarget.head`。B 不支持时，A 返回 `PeerUnsupported` 并指明要升级的电脑。

`Turn` 和 `userMessage` 的 `remoteReferences` 是可忽略的可选字段。规则见[其他电脑的项目和会话](v4.md#15-其他电脑的项目和会话)。

### v4 话题

`topics` 按连接取交集。用户客户端和 CLI 确认后才能发送 `OpenTopic`，或创建[不带项目的 Super Agent](topics.md#独立工作目录)。MCP 门面确认后才列出 `propose_topics` 和 `submit_topic`，发送 `ProposeTopics` 和 `SubmitTopic`。daemon 间的连接不开放。`OpenTopic.message` 带附件或引用时，还需要 `SendTurn` 对应的能力。

`Session.topicOf`、`topicProposal` 和 `topicResult` 无需协商。旧客户端忽略前者，把话题当成普通会话，并跳过后两种条目。daemon 不支持 `topics` 时，客户端不显示开话题的入口。规则见[话题](topics.md)。

插件 RPC 的 `PluginScope.readOnly` 只随宿主给内置插件的 `scope` 出现，只在为 true 时发送。`PluginScope` 不接受未声明的字段，旧版内置插件会拒绝带它的请求，不会当成可写执行。内置插件随 daemon 一起发布，须同步更新。其他插件收不到 `scope`，不受影响。

### v4 提问卡

`questionBatches` 按连接取交集，独立于 `topics`。MCP 门面确认后才列出 `ask_questions` 和发送 `AskQuestions`，用户客户端和 CLI 确认后才能在 `SendTurn`、`SteerTurn` 中带 `answers`。daemon 间的连接不开放。规则见[提问卡](topics.md#提问卡)。

- 旧 daemon 不提供这个工具，也就没有提问卡，话题照常使用 harness 自带的提问。
- 旧客户端按未知条目跳过 `questionBatch`，看不到问题，也不计入“需要你”。用户仍能直接发消息，等待中的卡随之变为已跳过。
- 旧客户端忽略 `userMessage.answersTo`，把 `text` 里的问答全文显示成普通消息。

### v4 远端消息

`remoteMessages` 支持 [`SendRemoteMessage`](peers.md#给已派出的任务发消息)，在 MCP 门面到 A、A 到 B 两段连接上分别取交集。A 到 B 还要求下列四项跨机委派能力。B 不支持时 A 报 `PeerUnsupported`，不发送命令，已有的委派照常工作。用户客户端直连 B 用 `SendTurn`，不使用此能力。

### v4 agent 审批

`agentApproval` 按连接取交集，独立于插件和跨机委派。MCP 门面用它确认支持作答，旧客户端用它确认支持 `GetAgentApproval`。新客户端改看 `GlobalDelegationTools.requireApproval` 是否存在，见[开关](delegation.md#委派工具开关与注入量)。跨机作答还要求 A 和 B 已协商下列四项委派能力及 `agentApproval`。缺少后者仍推普通待办引用，审批由人处理。此位仅表示实现支持，不能代替用户开关或机器授权。

`superAgentSettings` 由用户客户端或 CLI 与会话所在 daemon 独立协商。双方都显式开启后才能发 [`SetSuperAgentSettings`](v4.md#super-agent-设置)。未协商到时禁止试发，已有的 `agentApproval`、`sessionManagement` 或 `plugins` 都不能替代。读取可选的 `Session.superAgentSettings` 无需协商。MCP 和 daemon 间的连接不开放该能力。

### v4 跨机能力

`Hello.features` 与 `Welcome.features` 可选。各位仅在双方显式为 true 时生效，缺省或未知均不启用。用 `negotiatePeerFeatures` 求交集。配对管理和 `BindDelegationPeer` 先检查 `peerBinding`。发起跨机委派前对用户端到 A、A 到 B 的相关连接检查 `supportsRemoteDelegation`，要求同时支持以下四项。

- `peerBinding` 关联已配对客户端与 daemon。
- `remoteDelegation` 单跳派发与 Git 预检。
- `delegationSync` 状态、树、回执补推及确认。
- `remoteAttention` 随状态推送待处理事项引用。

旧 v4 端可继续本机业务。缺能力时在发送方报 `PeerUnsupported`，提示升级。禁止试发新命令或含远端意图的 `Delegate`，旧读端可能忽略整个命令或远端字段。能力不代表授权，也不替代 Runtime 能力。连接层不添加任何字段。见[跨机契约](peers.md)。

## 演进与解码

- 主机没开 relay 时，配对链接与原来完全一样，旧客户端照常使用。开启后链接多带 `relay` 和 `route`，旧客户端只接受原来的五种参数，会当成无效链接拒绝，即使里面有能直连的地址。升级客户端，或在主机上关闭 relay 后重新生成链接。链接的 `v` 仍为 1，已完成的配对不受影响。
- 配对链接、mDNS TXT 的 `v` 和握手前缀的版本标记描述连接格式，独立于上层协议版本。改变握手、密钥派生或记录布局需要新的连接格式版本。连接载荷复用 Schema 和 Ajv 校验，忽略新增字段。未知握手标签、拒绝原因、错误方向和无效格式都终止连接，不能跳过认证或回退到明文。
- v4 的现有必填字段是基线。后续新增字段都可选，缺省时维持原行为。保留旧字段的读取能力，不把可选改为必填，不收窄取值范围，不改变既有字段含义。破坏兼容的改动需要新的协议版本。
- 对象联合用 `oneOf`，各分支在 `definitions` 中命名并提供 `title`，以必填的 `type.const` 区分。同一联合内标签唯一，旧标签不能改作他用。标量的固定取值用 `enum`。
- 未声明的字段在各层都忽略。遇到陌生的非空字符串标签或枚举值时，跳过最近一层列表中的对应项，保留其他项和顺序。若没有列表可隔离这一项，丢弃整条消息。错型、缺失、空标签或已知分支缺少必填值都属于格式错误。
- **会话事件是例外**。不认识事件名，或遇到使整条事件无法解读的新条目类型、枚举值时，读端生成 `{ type: "unknown-event", originalType, sessionId, seq }`，保留外层事件名和序号，丢弃未识别的载荷。仍须校验会话和序号，已知事件的格式错误必须拒绝。发送方使用真实事件名。快照的 `items` 列表跳过未知条目，保留水位。工具的 `rawInput` 是原始 JSON，内部字段和标签原样保留。
- 新功能需要对方理解才有意义时，发送前检查 Runtime 的能力位。缺失的新能力按不支持处理。没有所需能力的 Runtime 返回 `Error.error` 中的 `UnsupportedCapability`，指明 `runtimeId` 和 `capability`。当 `capability = permissionModes` 时还必须带请求的 `permissionMode`，禁止模拟或降级。详见[配置规则](events.md#配置随新一轮生效)。

## 请求与流

`Request.requestId` 关联一次请求及其 `Response` 或 `Error`。`Cancel` 取消在途请求。`CancelTurn` 作用于具体的会话轮次。命令和成功结果的配对由请求方按 `requestId` 核对。

| 命令 | `Response.result.type` |
| --- | --- |
| GetDaemonStatus / StopDaemon | DaemonStatus / Ok |
| GetLogStatus / SetTestLogging / ClearLogs | LogStatus |
| ReadLogs | LogData |
| UpdateDevice / UpdateProject | Device / Project |
| GetLanStatus / SetLanEnabled | LanStatus |
| GetRelayStatus / SetRelay | RelayStatus |
| OpenDirectChannel | DirectChannelAnswer |
| GetUpdateStatus / StartUpdate | UpdateStatus |
| CreatePairingOffer / ListTrustedClients | PairingOfferResult / ListTrustedClientsResult |
| ListDirectory | ListDirectoryResult |
| CreateDirectory | ListDirectoryResult |
| PreviewProject | ProjectPreview |
| GetAssistSettings / SetAssistSettings | AssistSettings |
| SuggestInput | InputSuggestion |
| ListCommands / ListRemoteCommands | CommandList |
| ListUsageRequests / SummarizeUsage | UsageRequestPage / UsageSummary |
| RefreshContext | Ok |
| GetContextStatus | ContextStatus |
| GetContextSettings / SetContextSettings | ContextSettings |
| GetInstructionSettings / SetInstructionSettings | InstructionSettings |
| GetProxySettings / SetProxySettings | ProxySettings |
| ListPartners / SavePartner / RemovePartner | PartnerList |
| ListProjects / ListRuntimes / ListSessions | ListProjectsResult / ListRuntimesResult / ListSessionsResult |
| ListImportableSessions / ImportSession | ListImportableSessionsResult / Session |
| AddProject / UpdateSession / DeleteSession | Project / Session / SessionDeleted |
| RemoveProject / SearchFiles | ProjectRemoved / FileMatches |
| SearchMessages | MessageMatches |
| UpdateGroup | Ok |
| RefreshRuntime / SetFavoriteModels / RefreshQuota / UpdateRuntime | Runtime |
| CheckRuntimeUpdate | RuntimeUpdateInfo |
| CreateSession / ForkSession / SetUnattended | Session |
| OpenTopic | Session |
| ProposeTopics / SubmitTopic / AskQuestions | Ok |
| SendTurn | Turn |
| ReadReference | HistoryPage |
| SteerTurn / CancelTurn / StopBackgroundTask / DecideApproval / AnswerQuestion / SkipQuestion / Unsubscribe / RevokeTrustedClient | Ok |
| UploadAttachment / ReadAttachment | AttachmentUpload / AttachmentData |
| ReadSessionImage | SessionImageData |
| ReadArtifactFile | ArtifactFileData |
| ListArtifacts / GetArtifact / DeleteArtifact | ArtifactList / ArtifactDetailResult / Ok |
| ReadPeerWorkbench | PluginToolResult |
| StartTodo | TodoResult |
| UseArtifact / UploadArtifactFile / PeerReply | Ok |
| PublishArtifactVersion / ImportArtifact / SaveNote / UpdateArtifact | ArtifactPublished |
| ListTodos / DeleteTodo | TodoList / Ok |
| GetTodo / CreateTodo / UpdateTodo / ImportTodo | TodoResult |
| FetchNote | NotePreview |
| Subscribe / GetSnapshot | Subscribed / Snapshot |
| Delegate / DecideDelegation | Delegation |
| GetDelegationTree | DelegationTree |
| CancelDelegation / CancelSession / SendSessionMessage | Ok |
| Handoff / PreviewHandoff | Session / HandoffPreview |
| ReadHistory | HistoryPage |
| SetDelegationTools / GetSessionInjections | SessionInjections |
| GetGlobalDelegationTools / SetGlobalDelegationTools | GlobalDelegationTools |
| GetAgentApproval / SetAgentApproval | AgentApproval |
| SetSuperAgentSettings / ReadAvatar | Session / AvatarData |
| ReadProjectAvatar | AvatarData |
| DecideAgentApproval / DecideRemoteApproval / SubmitResult | Ok |
| InspectPlugin / InstallPlugin / SetPluginEnabled / RemovePlugin | PluginPreview / PluginInfo / PluginInfo / Ok |
| ListPlugins / GetPluginView / InvokePluginAction | PluginList / PluginView / PluginActionResult |
| GetPluginAsset / OpenPluginPanel | PluginAsset / PluginPanelOpened |
| PluginPanelMessage / ClosePluginPanel | Ok |
| SetSessionPlugins / CallPluginTool | Session / PluginToolResult |
| GetPeerIdentity / BindDelegationPeer | PeerIdentity / PeerBinding |
| PairPeer / RegisterPeerTarget / SetPeerEnabled | PeerTarget |
| ListPeers | PeerList |
| ListRemoteProjects / ListPeerGroups | RemoteProjects / PeerGroups |
| ListPeerProjects / ListPeerSessions / ReadPeerSession | ListProjectsResult / ListSessionsResult / HistoryPage |
| GetPeerGrant / SetPeerGrant | PeerGrant |
| ForgetPeer / AckRemoteReceipt / CancelRemoteDelegation / SendRemoteMessage | Ok |
| ListDelegationTargets / ResolveDelegationTarget | DelegationTargets / ResolvedTarget |
| AcceptRemoteDelegation / GetRemoteDelegation | RemoteDelegationStatus |
| WatchRemoteDelegation / GetRemoteDelegationTree | Subscribed / RemoteDelegationSubtree |
| ListRemoteRuntimes / OpenRemoteRun / WatchRemoteRun | RemoteRuntimes / RemoteRun / Subscribed |
| RemoteRunInput / ResolveRemoteCallback | Ok |

`commandResultTypes` 供请求方核对成功结果。旧版电脑的授权列表 `projectOverrides` 中遇到未知档位须跳过整条消息，防止丢失限制后扩大权限。

- `ListRuntimes` 立即返回当前目录。传 `subscribe: true` 同时订阅本连接的变更，先收列表，再收 `RuntimeUpdated.runtime`，按 ID 替换整个 Runtime。同一连接重复订阅只推一次，传 `false` 取消，省略则保持订阅状态。断线后重新请求列表并订阅。此类通知无需会话，不记日志、不消耗 Credit，写入受阻时可合并同一 Runtime 的更新。
- `ListProjects.subscribe` 和 `ListSessions.subscribe` 沿用同样的连接级订阅规则。列表变化时推送 `ListChanged { list }`，客户端收到后重新读取对应列表。它不带内容，短时间内的多次变化可合并成一条。新建会话和会话属性改变都会触发 `sessions`，轮次起止只更新 `updatedAt`，不触发。协商到 `sessionActivity` 后，轮次起止和待处理数的变化由 `ActivityUpdated { activity }` 推送，按 `sessionId` 替换，见[活动摘要](v4.md#活动摘要)。
- [名称和图标](v4.md#名称和图标)变化时，项目沿用 `ListChanged { list: "projects" }`。电脑以 `Welcome.device` 为初值，协商到 `displaySettings` 后自动接收 `DeviceUpdated { device }`，无需订阅，不消耗 Credit。旧端不接收此通知。
- 每个会话独立分配从 1 开始、严格递增的安全整数 `seq`。事件由 `(sessionId, seq)` 唯一标识。消费端按会话去重，按顺序处理后保存 cursor。占位事件同样推进该会话的 cursor。
- `Subscribe.cursor` 必填，0 表示从头读取，其他值表示已处理到该序号。只发送大于它的事件。返回的 `Subscribed.streamId` 标识本次流。`highWater` 表示订阅建立时的最高已提交序号，对 `Subscribe` 的响应始终带上，`WatchRemoteRun` 的响应不带。客户端据此区分补推的历史和实时事件，单次回读也据此结束。它不推进 cursor。
- 每条流初始额度为 0。`Credit.credit` 增加可发送的 `StreamData` 条数，每条携带一个事件并消耗一个额度。无额度时暂停数据发送。控制消息不占额度。`Unsubscribe` 指定流，`StreamEnd` 标记结束。
- `SnapshotRequired` 是占用一份 Credit 的 `StreamData`，随后结束旧流。其 `seq` 仅提示当前水位，不能据此推进已消费的 cursor。调用 `GetSnapshot`，应用完成后用快照的 `cursor` 重新订阅。若快照超过 1 MiB，按原 cursor 继续回放日志。提示发出后 `GetSnapshot` 返回 `FrameTooLarge` 时同样保留原 cursor。
- 协商 `snapshotPaging` 的连接积压过多时一律收到 `SnapshotRequired`，daemon 不再检查整份快照放不放得下。客户端必须带 `limit` 重取，取整份快照可能超限，沿原 cursor 重订又会收到同样的提示。
- 快照保存每个条目的当前值 `items`、实体 `entities` 和可选的最近用量，均截至同一 `cursor`。委派和交接随条目恢复。详见[回放与快照](events.md#回放与快照)。

`ListPeers.subscribe` 和 `PeerUpdated.peer` 沿用 Runtime 目录的连接级订阅规则，按 peerId 替换。跨机流使用独立的 `PeerStreamData`，每帧同样消耗一份 Credit，复用 Unsubscribe 和 StreamEnd。面板流用 `PluginPanelData`，规则相同。流内水位见[跨机恢复](peers.md#补推与确认)。

## 心跳

手机断网、App 被系统挂起或电脑休眠时，TCP 可能几分钟都不报告断开。WebSocket ping 不会穿过 relay，WebRTC DataChannel 也没有 ping，所以在加密通道内用 `Ping` 和 `Pong` 探测。两者没有其他字段，不消耗 Credit，不写日志，不进会话事件。见[交互样例](../fixtures/events/exchanges/heartbeat.ndjson)。

协商 `heartbeat` 后，从 `Welcome` 开始执行：

| 谁 | 做什么 | 时间 |
| --- | --- | --- |
| 客户端 | 发送 `Ping`，不论有没有其他消息往来 | 每 15 秒 |
| 客户端 | 没收到任何消息，断开并重连 | 连续 45 秒 |
| 手机客户端 | App 回到前台，立即发送 `Ping`，没收到任何消息就断开并重连 | 3 秒 |
| daemon | 收到 `Ping` 回应 `Pong`，发送积压时不回 | 立即 |
| daemon | 没收到任何消息，关闭连接并释放订阅 | 连续 60 秒 |

- 收到的任何消息都证明对方还在，包括不认识的消息，不要只等 `Pong`。
- 间隔固定，不能改成“空闲时才发”。客户端只收不发时，例如一直收到推送，daemon 会一直收不到消息而误关连接。`Ping` 加密后约 40 字节，前台每小时往返不到 1 MB。
- 45 秒按最大的消息定。一条消息最大 1 MiB，收全之前客户端看不到任何进展，`Pong` 也排在它后面。45 秒允许链路慢到约 24 KB/s。再短会让慢网络在打开长会话时反复断线、重取、再断线。上传大消息时 `Ping` 同样排在后面。
- daemon 的时限比客户端长。daemon 卡住或电脑休眠后恢复时，先到期的连接已经被客户端放弃。
- daemon 的发送缓冲有积压时不回 `Pong`。积压的内容到达后同样证明 daemon 还在，排完后会回应下一次 `Ping`。
- 手机 App 切到后台时停掉两个计时器，不为心跳保活。60 秒内回来，原连接可以继续用；超过后 daemon 已经关闭连接，由回到前台时的检查发现，重连后从 cursor 续传。

## 委派

`(sessionId, delegationId)` 标识一次委派，`revision` 记录受托会话已结束的轮数，`seq` 排序发起会话日志。同一 revision 可以有多次状态变化。断线后核对原委派，不自动重跑。详见[委派规则与示例](delegation.md)。

## Relay 服务与文字通道

v4 的可选能力 `relayService` 表示客户端理解普通中转的内容限制，也允许本机管理端在 SetRelay 明确传 full。已有配置缺省沿用原完整登记。full=false 启用普通中转，不发送保存在其他服务的密钥。RelayStatus.full 是本机选择，tier 是当前可用档位，keyStatus 区分 valid、disabled、invalid 和 exhausted，remainingBytes、renewsAt 分别为本期剩余字节和 UTC 下一周期的 Unix 毫秒数。客户端只显示本机状态，不转交凭据。

业务 Welcome.relayTier 在实际中转时标明 ordinary 或 full，直连时省略。档位由接收方 daemon 根据服务端的连接登记确定，不接受客户端自报。普通中转双方须协商 relayService，不兼容的端拒绝接入。仍校验原配对身份。禁止附件、图片、终端、独立文件管理与插件面板。工具调用保留可见文本输入，输出按同一次调用全部文本的 Unicode 码点合计，超出 1,024 时首尾各留 512，单独标记 outputTruncated。不得按每帧分别截断。换档时应重取正在查看的内容，不能重放写操作。
