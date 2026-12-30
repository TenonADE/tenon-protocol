# v4 跨机委派

[Schema](../schema/v1/peers.schema.json) · [命令返回与能力协商](compatibility.md) · [身份关联](connection.md#关联-daemon) · [本机状态机](delegation.md)

以下只描述子会话在 B 的跨机委派。会话留在 A、Run 在 B 时，见[远端 Run 和插件通道](plugins.md#远端-run)。

## 双端开关与授权

`ListPeers` 和 `PeerUpdated` 合并出站目标与入站来源。`PeerTarget.outboundRegistered` 表示本机有该目标的出站登记，关闭出站时仍为 `true`。纯入站来源为 `false`。旧端省略此字段时，只有 `outboundEnabled: true` 能确认出站登记存在。自动刷新地址前必须确认已有登记，避免创建新的出站目标。

1. B 发出邀请，A 接受并完成身份关联后，A 到 B 的出站和 B 对 A 的授权默认开启。只有主动连接的 A 能向 B 派任务、运行命令。工作台和只读会话两边互通。仅本机用户能管理配对、目标和授权。A 用 `SetPeerEnabled` 控制出站，B 用 `SetPeerGrant { peerId, enabled }` 按来源开关，普通重连不重置用户选择。`ForgetPeer` 移除本地登记。任一端关闭开关，这条连接就断开，停止派发和互通。已有任务按剩余授权核对。授权、配对和工具注入各自独立。
2. 授权只有开和关，不分档位，也不按项目区分。每次变更递增 `policyRevision`。`access` 恒为 `full`，`projectOverrides` 恒为空，与 `PeerAccess` 的 `read-only`、`collaborate` 一起只为兼容旧版电脑保留。旧客户端仍想调低时返回 `InvalidArguments`，授权不变。升级前调低过机器或任一项目的来源改为关闭，由用户重新打开。
3. 仅已配对的用户客户端能绑定 daemon。B 仅允许已认证、已授权的来源 daemon 使用下列命令。派发范围限 B 登记的项目，只能管理自己派出的任务。不能管理 B 的设备、授权、服务、密钥或转派其他机器。

授权开启时可用：

- 双向共用 [`SharedCommand`](v4.md#跨电脑使用工作台)，只含工作台操作和[会话回看](#读取会话)。`PeerReply` 只答复原连接待答的 `PeerCall`。
- 查询：ResolveDelegationTarget、ListPeerProjects、ListPeerSessions、ListPeerGroups、GetRemoteDelegation、WatchRemoteDelegation、GetRemoteDelegationTree
- 写入：显式拉取、AcceptRemoteDelegation、CancelRemoteDelegation、AckRemoteReceipt、DecideRemoteApproval、SendRemoteMessage，以及[远端 Run](plugins.md#远端-run) 的命令

用 `canUsePeerCommand(command)` 校验命令范围，`remotePermissionError(parent, target)` 复核执行档位。能否超出发起会话的档位由[创建前授权](delegation.md#创建前授权)决定，B 只核对结果没有超过受理时记录的上限。顺序为 `approval-required < auto-accept-edits < auto < full-access`。显式请求和实际档位越权均报 PermissionDenied，不自动降档。目标不支持显式请求用 `sessionConfigError` 报 UnsupportedCapability。未指定时由 `defaultPermission` 定为 auto，不支持就用 approval-required，只有 full-access 的（如 Pi）用 full-access。发起权限无法确认时禁止派发，目标 runtime-default 无法判定时只允许上限为 full-access。继承受理时的 unattended。

打开原生会话后、发送首轮前复核，续聊、交接、再委派、审批、配置更改、Run 重开及关闭授权时继续复核。停止新的越权操作，已越权的运行尝试停止，结果不明保留 unknown。权限档位不保证操作系统隔离。

A 预检目标后，如需用户授权，只在本机登记待答卡。批准后复用已解析的目标和基线，再发 `AcceptRemoteDelegation`。`parentContext.permissionMode` 保持父会话的实际值，`authorizedMode` 可选，只记录此笔批准的档位。B 核实授权，拒绝超过批准档位的请求。`submitResult: true` 要求 B 按[结果摘要](delegation.md#结果摘要)处理子会话。`group` 是 A 选定的[对话分组](delegation.md#指定对话分组)，B 写入子会话。A 的“允许本会话”不会改变 B 的授权。

## 目标和基线

- 多项目 Super Agent 在 `ListDelegationTargets` 和 `Delegate` 中用 `sourceProjectId` 选择 A 上负责的项目。仓库匹配与默认 HEAD 均取自该项目。省略时沿用会话的项目。Super Agent 自己的目录没有仓库，须指定 `sourceProjectId` 或 B 的 `projectId`。Super Agent 经 MCP 查询时，`DelegationTargets.peers` 列出每台已登记电脑的连接状态，包括离线的电脑。目标离线时派发直接返回 `TargetOffline`，不排队，也不改派其他电脑。

- A 先按 `(sessionId, delegationId)` 查重，再解析 `targetPeerId` 或 `targetDeviceId`。两者同时给出须一致。设备 ID 有歧义时须指定固定公钥。跨机先查远端目录，不查本机 Runtime。MCP 仅按当前 Run 和项目过滤目标、派发、读树、取消、接收回执和[直接下级审批](delegation.md#跨机审批)。其他远端会话只能按[读取会话](#读取会话)回读，消息只能[发给自己派出的任务](#给已派出的任务发消息)。
- B 只匹配有权访问的已登记项目。`repositoryKey` 用规范化 Git 主机、非默认端口和仓库路径，兼容 SSH、SCP、HTTPS，去凭据、查询、片段和末尾 .git，排除本地路径。多候选提示从授权目录选择。显式 `projectId` 始终指 B 的项目，无可识别来源或 scratch 须明确选择。
- Super Agent 向自己负责的远端项目派任务，省略 `base` 和 `sourceProjectId` 时，A 发 `ResolveDelegationTarget { projectId, head: true }`，由 B 固定该项目当前的 HEAD。
- 其余情况省略 `Delegate.base` 时，A 固定当前 HEAD 的完整提交 ID，交给 B 的 `ResolveDelegationTarget`。Branch.value 为合法短分支名，Commit.value 为完整小写十六进制对象 ID。拒绝表达式、路径和选项，B 再用 Git 校验。不带基线时可用 `ResolvedTarget.targets` 枚举授权范围内的 Runtime 和项目。带基线时预检须返回唯一目标和 `base.resolvedCommit`，Commit 本身已是固定 ID 时可省略后者。正式受理按固定提交复核，分支移动不改变它。
- `Delegate`、`ResolveDelegationTarget`、`AcceptRemoteDelegation` 的 `fetch?` 缺省为 false，解码不补字段。A 逐跳传递用户选择。B 禁止隐式网络拉取。缺对象且显式 true 时只从该项目自己已配置的 remote 拉取指定分支或提交，只进对象库，不接受请求指定的地址，不更新引用、索引或原工作目录。不拉取时缺提交报 RemoteCommitMissing，拉取失败报 RemoteFetchFailed。
- B 原子登记唯一受理记录后基于固定提交创建独立 detached worktree。子会话是普通可写 main，`delegatedFrom` 记录 A 的设备、peerId、父会话与委派 ID，`workspaceId` 定位工作区，保留 B 原项目 ID。首轮只发送一次任务原文。续聊、交接和重启保留工作区，丢失时禁止回退原目录。内核不 clone、不跨机复制代码。

## 读取会话

A 主动连接 B 并协商 `remoteProjects` 后，可用 `ListPeerProjects` 查询 B 登记的项目，不含无项目会话。`ListPeerSessions { projectId }` 返回该项目最近 50 个未归档的主会话，还有更多时带 `truncated: true`。`ListPeerSessions.peerId` 只在会话工具请求本机 daemon 时使用，由 A 转发。

双方都能用 `ReadPeerSession { sessionId, projectIds?, cursor? }` 回看对方的会话。正向协商 `remoteProjects`，反向协商 `resourceAccess`。返回 `HistoryPage`，从最近一页向前翻，只含用户消息和模型回复。会话工具回看用户 `@` 的会话时省略 `projectIds`，包括未移除的无项目会话。Super Agent 按负责范围回看时带 `projectIds`。会话不在指定项目内或所属项目已移除时返回 `NotFound`。引用不能用来给对方发消息。

双方协商 `delegationGroups` 后，A 用 `ListPeerGroups` 查询 B 的分组，返回 `PeerGroups { projects[], sessions[], repositories[]? }`。前两个列表的每项都是 `{ projectId, group }`：`projects` 是各项目所属的项目分组，`sessions` 是未归档的会话所属的对话分组，每个项目和分组的组合只列一次。`repositories` 的每项是 `{ projectIds[] }`，列出 B 上同一仓库各工作树内相对目录相同的项目，只登记一个的不列。A 按[同一个项目的范围](delegation.md#指定对话分组)使用。已移除的项目和其中的会话不列。查询方向同 `ListPeerProjects`。

## 给已派出的任务发消息

发起会话可以给自己派到 B 的子会话发新一轮消息，或插入正在进行的一轮。要求[协商 `remoteMessages`](compatibility.md#v4-远端消息)。见[交互样例](../fixtures/events/exchanges/remote-message.ndjson)。

`SendRemoteMessage { key: { parentSessionId, delegationId }, messageId, text, steer? }` 成功返回 `Ok`。MCP 门面发给 A，A 核对后把同一命令发给 B。用户仍在 B 的连接上用 `SendTurn` 和 `SteerTurn`。

1. **定位**：只能用委派键，命令不接受会话 ID。A 要求 `parentSessionId` 等于 MCP 绑定的会话，委派由它直接派出且子会话在 B。B 从认证连接取来源，按来源和 `key` 找到受理记录，只操作该记录绑定的子会话。下级再派出的会话和 B 上的其他会话都无法指定。
2. **方式**：省略 `steer` 或传 false 时开始新一轮，子会话须空闲。`steer: true` 插入正在进行的一轮。A 不知道 B 当前的轮次 ID，由 B 取子会话此时的活跃轮次，没有时报 `TurnNotActive`，不改为新开一轮。
3. **权限**：B 按续聊的规则复核授权、受理时记录的上限和子会话的实际档位。命令不能改配置，也不带附件和引用。
4. **返回时机**：新一轮在 B 提交 `TurnStarted` 后返回，插话在原生端确认送达后返回。
5. **后续**：B 照常推 `RemoteDelegationChanged`，新一轮开始时为 `running`，结束后 `revision` 加 1，按原委派的 `notification` 交回执。插话不单独产生回执。这一轮由上级发起，[结果摘要](delegation.md#结果摘要)的提醒照常适用。

`messageId` 是持久幂等键，与来源和 `key` 一起在 B 保存。

- 同键、同 `text` 和 `steer` 重发，返回原来的结果，不再投递。省略 `steer` 与 false 等价。同时到达的请求等待同一次投递。内容不同报 `RequestConflict`。
- B 把新一轮的 `TurnStarted` 和键原子写入。插话在交给原生端之前先记下键，中途退出或未获确认时，这个键此后一直返回 `SteerUnconfirmed`，不再投递。
- 投递前被 B 拒绝，或原生端明确拒绝的请求不占用键，条件恢复后可用同一个键重试。
- A 发送前已离线报 `TargetOffline`，不排队。发出后断线报 `MessageUnconfirmed`，A 不自动重发。重连后用同一个 `messageId` 重发即可得到确定结果，不会重复投递。换新的 `messageId` 才表示另一条消息。门面在报错时给出 `messageId`。

| 错误码 | 触发条件 |
| --- | --- |
| `NotFound` | A 或 B 没有这个委派，或尚无子会话 |
| `InvalidArguments` | 子会话不在 B |
| `PermissionDenied` | 不是调用方自己派出的，或超出受理时的档位 |
| `TargetOffline` / `PeerUnsupported` | 对方离线，或版本较旧 |
| `TurnBusy` / `TurnNotActive` | 开新一轮时正在回复，或插话时没有活跃轮次 |
| `SessionBusy` | 正在等审批或回答而不能插话，或委派的取消尚未确认 |
| `UnsupportedCapability` | 子会话的 Runtime 不支持 `steer` |
| `SteerUnconfirmed` / `MessageUnconfirmed` | 原生端没有确认，或等待 B 答复时断线 |
| `RequestConflict` | 同一 `messageId` 的内容不同 |

## 幂等、路径与树

线上 `key` 只有 parentSessionId 和 delegationId。B 从认证连接取得 sourcePeerId，三者构成持久键。同键同参数返回当前记录，冻结继承值、提交和工作区。更改目标、项目、基线、fetch、任务、授权、配置或通知方式均报 DelegationConflict，省略 fetch 与 false 等价。预检不授予权限。派出前离线立即失败，不排队。已发出但结果不明记 unknown，按原键 GetRemoteDelegation 核对，无法证明时保留 unknown，不自动重跑。

A 从可信记录构造 `parentContext`，包括根、从根到父会话的 path、发起方实际权限、unattended 和能否 steer。普通 Delegate 不能提供这些授权依据。B 核验来源与路径，使用 `remoteDelegationPathError` 计入本机及跨机深度。根为 0，最多五层。节点按 (deviceId, sessionId) 比较，跨机边须带 parentDeviceId、rootDeviceId。B 的受托会话和后代只能在 B 内按 canDelegate 派发，禁止派回 A。交接和分叉保留工作区及来源限制。

RemoteDelegationStatus 返回当前 delegation 和 changeSeq，不能据此跳过未收齐的回执。RemoteDelegationSubtree.anchor 是该键的跨机入边，delegations 只含 B 内部的后代，保留全树深度和根。RemoteTreeChanged 提示重新读取。A 合并入整树，远端不可见时标记 incompleteDevices。对方在线但拒绝读取某个项目时，只略去那棵子树。树只含元数据。逐层取消穿过空闲节点，遇跨机边传 CancelRemoteDelegation，按 cancelId 持久去重。断线保留 cancelPending 与 unknown，重连核实轮次再补同一次取消，避免误伤新轮次。Ok 仅表示受理。

## 补推与确认

- 会话 seq、每条委派的结束轮次 revision 和该键的变化序号 changeSeq 独立。WatchRemoteDelegation 携带最后完整落库的 afterRevision、可选 afterChangeSeq。B 先注册监听再取一致快照，Subscribed.highWater 和 revision 分别报告变化和回执水位。按序补齐后切实时推送，首轮完成后保留订阅。重连即使变化水位已追平也须补齐缺失 revision。无变化游标时返回当前状态和待办全量。禁止轮询。
- PeerStreamData 绑定订阅键。RemoteDelegationChanged 同一 revision 可有多次变化，按 changeSeq 去重。可选 pending 是该委派当前全部待处理事项，数组整体替换，空数组清空，省略表示不更新。待办变更、重建订阅时发送全量。AttentionRef.kind 首期为 approval、question、blocked，允许扩展。原生子任务用实际 sessionId。desktop 同时直连各台已配对电脑，直接在 B 的连接上查看、审批、回答及续聊。尚未配对时先提示连接 B。
- [跨机审批](delegation.md#跨机审批)仅对已协商 `agentApproval` 且有作答权限的 A 发送摘要。直接下级的待答 `approval` 引用中，`agentReviewable: true` 与 `approval` 必须同时出现或同时省略。摘要只含 `prompt`、含 `allowOnce` 的实际 `options` 和父工具的 `tool.title`、`tool.kind`、`tool.inputSummary`。B 复核来源和直接父子关系，先按本轮密文规则脱敏，再用 `remoteApprovalFields(approval, source)` 构造字段。非密文传 `{ secret: false, tool, inputSummary }`，摘要取自安全的命令或关键参数。题面和输入摘要分别保留前 600 个 Unicode 码点，收端拒绝超长字段。密文传 `{ secret: true }`，仅保留标记和定位信息。问题内容、表单值、URL、密文、`rawInput` 和输出均不得传递。
- A 仅用摘要生成直接上级的唤醒消息和展示当前待办，不另存 B 的会话正文。B 作答时再次校验授权和待答资格。审批结算或失效时移除引用及摘要，转交人或失去判断资格时仅保留待办定位。A 按 `changeSeq` 整体替换，不能把旧摘要合并回新引用。见[允许一次与交人](../fixtures/events/exchanges/agent-peer.ndjson)。
- B 将 TurnEnded、当轮回执和变化原子落库。RemoteReceipt 仅交已登记的直接父会话。turnId 是子轮次，none 仅传元数据，无 receipt 或 delta，不唤醒。其余模式保留原文。超过 1 MiB 时首帧带 partial 的 DelegationReceipt，后续同键、changeSeq、revision、turnId 的 RemoteReceipt 仅附 delta，直接使用 ItemDelta。field 固定 result，sessionId 取父会话，itemId 取 delegationId，seq 是本次回执内从 1 起的连续片号，不写入会话日志。末片 endStatus 必须等于回执状态。A 写本机会话时按实际卡片 ID 和日志序号重新分帧。
- 用 `checkRemoteReceipt(frame, notification)` 核对登记的通知方式，使用 `remoteReceiptOrder` 识别重复和缺号，`appendRemoteReceipt` 拼接连续分片。未收齐不交付、不推进水位，断线从最后完整 revision 恢复。逐轮原子更新卡片、保存 revision、登记通知，提交后发 AckRemoteReceipt。重复回执核对原 turnId 后重发 ACK，不重复通知。缺号先核对补齐。ACK 和上级实际收到通知的 deliveredToTurnId 分开记录，B 不填后者。

## 错误与处理

沿用 CommandError.code。仅展示已授权项目，不泄露其他项目的存在性、名称或路径。失败禁止改派。

| 错误码 | 处理 |
| --- | --- |
| TargetOffline / PeerUnsupported | 恢复连接或升级目标 daemon |
| PeerIdentityMismatch / AmbiguousDevice | 核对固定身份并重新配对，或明确选择 peerId |
| RemoteDelegationDisabled / PermissionDenied | 核对两端开关与实际权限 |
| RemoteProjectRequired / AmbiguousProject | 显式选择已授权项目 |
| RemoteProjectMissing | 先在目标电脑登记该项目 |
| RemoteBranchMissing / InvalidBaseRef | 选择已有分支或修正基线 |
| RemoteCommitMissing / RemoteFetchFailed | 先推送提交，或检查目标 remote |
| WorkspaceUnavailable | 检查 B 的工作区路径与磁盘 |
| DelegationConflict | 按原参数核对或为新任务使用新键 |
