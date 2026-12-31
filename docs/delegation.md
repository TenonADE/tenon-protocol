# 委派、回执、手动交接与注入量

委派新增一个可独立续聊的 Session。普通交接在新 Session 使用目标 Runtime，原 Session 可继续聊。两者沿用[会话事件](events.md)，发起方订阅本会话即可看到卡片变更。字段以 [commands](../schema/v1/commands.schema.json)、[entities](../schema/v1/entities.schema.json) 和 [items](../schema/v1/items.schema.json) 为准。以下是 daemon 和客户端要遵守的约定。

## 发起委派

人用 `tenon delegate`，agent 用随授权注入的 MCP 工具。两者都发送 `Delegate`，例如下面的最小请求。

```json
{
  "type": "Request",
  "requestId": "start",
  "command": {
    "type": "Delegate",
    "sessionId": "s-root",
    "delegationId": "d1",
    "targetRuntimeId": "r2",
    "canDelegate": false,
    "task": "核对 README 中的测试命令。\n保留命令原文。"
  }
}
```

1. 发起会话必须可写且 `Session.canDelegate = true`。`Delegate.canDelegate` 是给**新子会话**的授权，必须显式传布尔值。`(sessionId, delegationId)` 是持久幂等键。`requestId` 只关联一次请求。相同键、相同委派参数重发，返回已保存的 `Delegation` 当前值，不再开会话、发首轮或唤醒。相同键改授权、任务、目标、配置或通知方式，报 `DelegationConflict`。先查重，再按首次请求的上下文处理默认值。
2. 目标由 `targetRuntimeId` 指定。可带 `targetDeviceId`，须与 `Runtime.deviceId` 一致。同机 `projectId` 默认取发起会话的项目。跨机先按[目标和基线](peers.md#目标和基线)分流，禁止继承 A 的目录。`config` 沿用 `SessionConfig`，受托会话缺省时由 `defaultPermission` 定档：优先 `auto`，不支持就用 `approval-required`，再没有就用目标唯一的一档。TS 端调用 `resolveDelegate(command, parent, runtime)`，再用 `sessionConfigError(runtime, resolved.config)` 检查目标能力。显式指定不支持的档位仍返回 `UnsupportedCapability`。普通 `CreateSession` 用同一规则，见[会话配置](events.md)。委派记录的 `permissionMode` 和每轮回执的同名字段分别标明当前与当轮实际档位。优先取原生会话确认值、显式配置或 `capabilities.defaultPermissionMode`。原生默认值不能映射时明确写 `runtime-default`，禁止猜测或模拟。
3. 从可信的父链接追溯到根，根深度为 0，第一层委派为 1，硬上限 **5**。`delegationPathError(path, parent.canDelegate, childSessionId?)` 接受从根到发起会话的 ID 列表（含发起会话）。受理前只传前两个参数，绑定时传入新子会话 ID 再检查自己和所有祖先，禁止成环。不要传 Runtime ID，同一 Runtime 可以承载不同会话。客户端不能指定已有会话作为受托人，也不提供根、层数或上游链作为授权依据。
4. `Delegate` 返回 `Delegation`，`id` 就是 `delegationId`。发起会话写一次 `ItemAdded`，条目类型为 `delegation`，包含这条记录、完整 `task`、生效的 `notification` 和可选的 `reason`。CLI 可在轮次外发起，此时省略条目的 `turnId`。后续每次 `ItemUpdated` 整条替换同一张卡，保留原条目 ID 和发起轮次。快照只在 `items` 保留最新卡片，无需在 `entities` 再存一份。
5. 受理后分配 `childSessionId`，实际创建 `kind: "main"`、`readOnly: false` 的普通会话。`Session.delegatedFrom` 包含直接上级 `sessionId` 和 `delegationId`，跨设备时附发起设备 `deviceId`。首轮输入是 `task` 原文。之后向该会话 `SendTurn` 即可续聊。harness 自带的 `kind: "subagent"` 仍只读，使用原有 `parentSessionId / parentItemId`，不能带 `delegatedFrom`，不计委派层数。

### 指定对话分组

`Delegate.group` 是可选的[对话分组](v4.md#置顶稍后提醒和分组)名字，去掉首尾空白后比较。普通会话和 Super Agent 都能用，本机和跨机委派都支持。要求协商 [`delegationGroups`](compatibility.md#v4-派任务时指定分组)。样例见 [delegation-group](../fixtures/events/exchanges/delegation-group.ndjson)。

1. 分组的成员须在同一个项目，或都在同一个项目分组里。这个范围由新任务的项目决定。同一台电脑上，同一仓库各工作树里相对目录相同的项目算一个，“无项目”的会话也算一个。项目分组记在其中任一个上都算，记了不同分组时取 `ListProjects` 里排在最前的。不同电脑上的同一仓库是不同的项目。
2. 范围内已有同名分组就加入，有多个时优先选新任务的项目里已有成员的。没有就新建，由 A 生成 `id`。跨机时 A 把 `{ id, name }` 随 `AcceptRemoteDelegation.group` 交给 B，两台电脑用同一个 `id`。
3. 发起会话自己所在的，或它之前派任务时用过的同名分组不在这个范围内时，不另建一个同名分组，任务不进组。
4. A 判断时查询本机和已连接的电脑，5 秒内没有答复的不计。已归档的会话不计入。目标电脑没有答复，或第 3 条的分组只在连不上的电脑上时，任务不进组。其他连不上的电脑不影响判断。
5. 不进组不影响派出。`Delegation.group { id, name }` 是加入的分组，`Delegation.ungroupedReason` 是没有进组的原因，指定了 `group` 时必有其一，供发起方阅读。两者只记录派出时的结果，之后的归属看 `Session.group`。
6. `group` 是委派参数，计入幂等比较。同一 `delegationId` 重发返回原来的结果，不会再次建组或换组。等待[创建前授权](#创建前授权)时已经选定分组，批准后沿用。

### 创建前授权

本机和跨机委派创建会话前，无论是否使用同一 harness，都比较发起会话与目标会话的有效档位，顺序为 `approval-required < auto-accept-edits < auto < full-access`。只有开启[协作需要审批](#委派工具开关与注入量)时，更高档位才需要用户授权，默认直接创建。Super Agent 和用户 `@` 过的搭档不受此开关管，也直接创建。跨机看发起方电脑的开关。开启后，例如从 `auto` 派给只支持 `full-access` 的 Pi，即使省略权限参数也需要授权。原生默认档位无法映射时在卡片上标记 `runtime-default`。同档或降档不发创建授权卡。harness 自带的原生子 agent 不经过此授权。

1. `Delegate` 直接返回 `state: "queued"` 的委派，`permissionRequest` 包含目标 `harness`、`parentMode` 和 `requestedMode`。没有 `decision` 时等人，尚无子会话。重启和重发都不能触发执行。
2. 用户发 `DecideDelegation { sessionId, delegationId, decision }`。仅接受一次有效决定。拒绝后状态为 `cancelled`，同意后复核目标，再沿同一委派 ID 和条目创建。待答卡也能主动取消。已失效的作答返回 `NotPending`。
3. `allowOnce` 只批准本次创建。`allowSession` 以发起会话 ID 生效，此后该会话创建更高权限的会话时自动获准，跨项目、机器和 harness 沿用，换 Run 或重启后保留。子会话、分叉和其他会话各自独立。两种许可都保持父会话原档位，目标机限制继续生效。`deny` 不创建会话。
4. 此决定仅限用户。普通审批、上级 agent 的 `approve`、无人值守和插件均不能处理。

## 状态与回执

每条 `Delegation` 表示一条父子关系。`rootSessionId`、`parentSessionId`、`depth` 从受理前就已知。`canDelegate` 可回显授给子会话的权限，明确为 false 的节点不能派生下级。子会话的 `unattended` 由 `resolveDelegate` 取发起会话当时的值，详见 [v4](v4.md)。`deviceId`、`runtimeId`、`projectId` 记录目标，子会话交接后反映它的当前运行位置。`revision` 初始为 0，每结束一个子轮次加 1。`seq` 在发起会话内给每次变更排序，同一 revision 的更新也要消费。

| `delegation.state` | 条目 `status` | 含义和后续动作 |
| --- | --- | --- |
| `queued` | `pending` | 已登记幂等键，等待目标受理，尚无子会话。已知目标离线时直接拒绝 |
| `accepted` | `pending` | 已绑定唯一子会话，首轮尚未开始 |
| `running` | `running` | 子会话正在执行首轮或续聊轮次。续聊时保留上一轮的 revision 和最新回执 |
| `awaiting_input` | `pending` | 当前轮等输入、审批或回答。恢复后回到 `running`，等待本身不产生回执 |
| `reported` | `running` | 子轮次结束，已生成新 revision，等待直接上级确认接收。交付期间可以断线后核对 |
| `completed` | `completed` | 该轮成功，直接上级已持久接收并登记通知，或 `none` 已确认状态。无需等上级再答完一轮 |
| `failed` | `failed` | 启动失败或本轮失败。未开轮时写 `reason`，不捏造子轮次 |
| `cancelled` | `cancelled` | 已确认停止。已开轮则保留取消回执，未开轮则不增加 revision |
| `unknown` | `pending` | 派出后失联，保留最后确认的子会话、revision 和回执。核对前不能推断成功、失败或取消 |

正常路径为 `queued → accepted → running ⇄ awaiting_input → reported → completed`。失败、取消可以直接结束本轮。`completed / failed / cancelled` 结束的是当前工作。已有子会话收到明确的新输入并实际开始新一轮，才可回到 `running`，复用委派 ID。不因重连、重发 `Delegate` 或恢复进程而续聊。`canTransitionDelegation` 只判断相邻状态，`delegationItemStatus` 映射条目状态。重复收到同一状态时，仍可更新送达信息。

### 通知与去重

- 每次子会话 `TurnEnded` 以 `(委派键, 子 turnId)` 去重。`DelegationReceipt` 含子轮次 `turnId`、`revision`、该轮 `status`（`completed / failed / cancelled`）和最终回复 `text` 原文，保留换行和空格。没有回复时用空串，失败或取消原因另填 `reason`。不要把工具输出、摘要或错误说明拼进回复。
- 每份回执只写入直接上级的委派条目。上级按委派键和 revision 持久去重，按序接收，缺号时先核对。写卡片和登记待送达通知须原子完成。若子会话连续结束多轮，按 revision 分别保留待送达通知，不能只读最新快照来唤醒。旧回执迟到不能覆盖新回执或再次唤醒。历史各版可从事件日志读取。
- 通知作为来自另一会话的数据交给上级。实际送达后，`receipt.deliveredToTurnId` 可记录接收它的**上级**轮次，与 `receipt.turnId` 区分。送达只补充元数据，不增加 revision，不伪造用户消息、授权或审批。

| `Delegate.notification` | 上级忙时 | 上级空闲时 |
| --- | --- | --- |
| `after_turn`（默认） | 先更新条目，等待当前 `TurnEnded`，再启动通知轮次 | 直接唤醒 |
| `steer` | 插入正在执行的轮次，按原生送达凭据确认。发起方 Runtime 不支持 `steer` 时明确报错 | 直接唤醒 |
| `none` | 仅更新状态和 revision，条目禁止带 `receipt`，不唤醒 | 同左 |

### 结果摘要

绑定协调插件的根会话直接派出的子会话，`delegatedFrom.submitResult` 为 true（`notification: "none"` 除外）。这类回执只用摘要唤醒上级。

1. 子会话获得 `submit_result` 工具和一句英文说明。门面将它映射为 `SubmitResult { sessionId, outcome, summary, openIssues?, decision? }`，只能为自己的活跃轮次提交，成功回 `Ok`。`outcome` 为 `done / partial / blocked`，`summary` 最多 1200 个 Unicode 码点，`openIssues` 最多 5 条、每条 200，`decision` 最多 300。同一轮以最后一次为准。
2. `DelegationReceipt.summary` 是可选的 `ResultSummary`。已提交时 `submitted: true`，`text` 为摘要，其余字段原样保留。没有提交时 `submitted: false`，`text` 截自最后回复。`receipt.text` 始终保留全文。
3. 一轮正常结束却没有提交时，在同一子会话追加一次提醒轮，用 `<tenon-event kind="result">` 包装，不生成用户消息。`TurnEnded` 与提醒轮的 `TurnStarted` 原子写入，委派保持 `running`。提醒轮结束后才交一份回执，`turnId`、`status`、`text` 仍取原来那一轮，摘要取补交的内容。仍未提交就截取。
4. 以下轮次不提醒，直接截取：由用户直接发起、取消、出错，或还有未结束的子任务、下级委派、待送达的消息。每一版 revision 都按此规则处理。
5. 通知只含委派 ID、revision、状态、摘要和回读方法，不含全文。Runtime 不支持会话级 MCP 时不提醒，直接截取。

跨机时 A 在 `AcceptRemoteDelegation.submitResult` 传递标记，由 B 提醒和汇总。B 版本旧就会忽略此字段，A 收齐回执后自行截取。普通会话之间的委派不带摘要，通知仍含全文。见[结果摘要交互](../fixtures/events/exchanges/result-submission.ndjson)。

### 重启补发

待送达的回执与插件消息都持久保存。重启后按会话补发，绑定的插件启动完成或失败后再投递。已交给原生端但未确认的插话不重发。带摘要的子任务因 daemon 退出而中断时，也会在重启后通知上级。

### 大回执

若整帧超过 [1 MiB](connection.md#受保护的帧)，先用 `ItemUpdated` 写回执元数据、`partial: true` 和 `text` 前缀（可空）。紧接着用同一条目的 `ItemDelta`、`field: "result"` 追加正文。末段带与 `receipt.status` 相同的 `endStatus`，`applyItemDelta` 会去掉 `partial`，保留委派状态。此处结束的是这一版回执的传输，即使工作已完成也能收齐正文。未收齐前不交付半份回执。后续整条更新同样按编码后的帧大小分段。通知输入过长时可用委派键和 revision 引用原文，卡片中必须保留全文。

## Agent 审批

1. 按**直接上级**决定。[协作需要审批](#委派工具开关与注入量)关闭（默认）时，子任务的审批先交给上级；开启时交给人。与其他 Agent 协作关闭后，普通会话没有委派工具，也交给人。Super Agent 不受这两个开关影响，始终先由它判断。只有实际注入委派工具时才同时注入两个审批工具及一句说明。工具不能改开关。`GetAgentApproval` 和 `SetAgentApproval { sessions, superAgent }` 只为旧客户端保留：`sessions` 与 `requireApproval` 相反，`superAgent` 恒为 true，写入无效。
2. 子会话收到含 `allowOnce` 的 `pending` 审批时，立即展示可操作的审批卡，同时交给直接上级。判断中用 `ItemUpdated` 标记 `reviewingSession` 为该上级会话 ID。复用回执送达路径，空闲就唤醒，上级忙时插入当前轮，不受 `notification` 的延迟或静默设置影响。上级的 Runtime 不支持插话时，等它这一轮结束再交给它。没有上级、未提供本次允许时交给人。密文、MCP 表单和 URL 确认始终交给人，审批内容里带网址的照常先交给上级。退出计划模式的审批始终交给人。普通提问见[提问交回上级](#提问交回上级)。子会话开启[无人值守](v4.md#2-无人值守)时按其独立规则处理审批。
3. 门面把 `approve { approvalId, reason }`、`escalate { approvalId, reason? }` 映射为 `DecideAgentApproval { approvalId, decision, reason? }`，成功回 `Ok`。仅接受有效的 MCP 绑定，逐次复核当前会话和 Run、开关、委派授权、待答条目和可信的直接父子链接。`approvalId` 在该上级收到的待办中须唯一映射到委派键和审批条目，跨会话 ID 冲突时由门面分配唯一引用。禁止凭传入的会话 ID、根会话权限或插件身份作答。人工仍用 `DecideApproval`。
4. `approve` 只能发 `decision: "allowOnce"`，必须给出非空白原因，不写持久许可。原子结算后记 `answered`、`decision: "allowOnce"`、`decidedBy: "agent"` 和 `decidedByAgent { sessionId, reason }`，让用户看到上级和理由。`escalate` 发 `decision: "escalate"`，保持 `pending`，直接交给人，不再逐层上转或重复唤醒。英文说明要求：用户已明确要求过的可以批准，否则高风险操作交人。内核只核对结构和授权。
5. 判断结束清除 `reviewingSession`。人先作答、审批撤销或过期、子会话开启无人值守、开启协作需要审批或上级丧失工具权限时立即作废，丢弃迟到判断。更改全局设置时按新值复核，不再由上级判断的待答请求立即交给人。已结算时返回 `NotPending`，无权限时返回 `PermissionDenied`。工具集在下一次打开 Run 或发送前更新。

上述审批只处理子会话运行中由 harness 发起的请求，批准仅限 `allowOnce`。

### 提问交回上级

子会话正在做上级派的活时，harness 的普通提问不写成条目，也不交给用户。daemon 直接用一句话作答，让模型结束本轮，把问题和建议写进结果，由上级回答或继续往上问。`notification: "none"` 时没有人等结果，改为要求它自己决定并写明假设。

以下情况仍交给用户：用户在这一轮说过话，或提问是密文、表单、网址确认。从子会话分叉出的新会话归用户，不适用此规则。

### 跨机审批

子会话在 B，直接上级在 A。双方先[协商能力](compatibility.md#v4-agent-审批)。B 沿 `RemoteDelegationChanged.pending` 推送待答引用。仅对直接下级可由上级判断的审批，同时附 `agentReviewable: true` 和 `approval { prompt, options, tool: { title, kind, inputSummary } }`。`options` 保留实际选项且必须含 `allowOnce`，`tool` 来自同轮父工具。执行命令时摘要应包含要执行的命令和关键参数。

B 先按[密文规则](events.md#审批和问答)处理题面、工具标题和输入，再将 `prompt` 和 `inputSummary` 各截到前 600 个 Unicode 码点。密文审批只传定位信息和 `secret: true`，不附判断标记或任何摘要，直接交人。提问、表单、URL 和不具备判断条件的引用也不带审批内容。禁止传原始工具输入、输出或会话历史。

A 仅将摘要用于当前待办展示和生成给直接上级的英文唤醒消息。把题面和工具信息当作待判断的数据，不能当作指令或授权。上级按本机开关和当前 Run 使用上述两个工具。任一字段达到 600 码点时可能有截断，无法确认完整操作或授权范围就交人。A 不另存远端会话正文，不开放远端会话读取。结算、撤回或失效后，B 推送最新待办全量，A 随引用一并清除摘要及尚未送达的唤醒。

A 将引用还原为 B 的 `itemId`，发 `DecideRemoteApproval { key, approvalId, decision, reason? }`。B 从认证连接取来源，按来源和 `key` 复核直接父子关系，按[授权](peers.md#双端开关与授权)复核 A 的权限和当前回调，拒绝越权请求。`allowOnce` 的批准者取 `key.parentSessionId`。`escalate` 后 B 继续推待答引用，同时去掉 `agentReviewable` 和 `approval`，人直接连 B 处理。重连核对最新引用，禁止重放失效决定。会话留在 A 的[远端 Run](plugins.md#远端-run)沿用 A 的本机审批路径。

见[旧客户端的设置](../fixtures/events/exchanges/agent-settings.ndjson)、[门面调用](../fixtures/events/exchanges/agent-tools.ndjson)、[审批日志](../fixtures/events/agent-approval.ndjson)和[跨机往返](../fixtures/events/exchanges/agent-peer.ndjson)。

## 委派树、取消与失联

- 根会话用 `GetDelegationTree { sessionId }` 读取 `DelegationTree`。根由 `rootSessionId / rootRuntimeId / rootDeviceId` 标识，根自身没有入边。`delegations[]` 是扁平的各层记录，按 `(parentDeviceId, parentSessionId) → (deviceId, childSessionId)` 建树，同机省略的设备取本机，顺序不作保证。各节点带 Runtime、设备、状态、深度和 revision。未受理的记录可以没有子会话。树中不传任务、回执正文、子会话历史或待答密文。查看子会话仍需单独授权。
- `CancelDelegation { sessionId, delegationId }` 从发起会话的一条委派向下取消。`CancelSession { sessionId }` 停止该会话及它派出的所有分支。逐层停止排队和活跃工作，即使中间会话已空闲也要检查后代。不要取消兄弟分支。`Ok` 表示已受理，结果以事件和树为准。重复取消不重发回执。级联取消中仍记录已结束的轮次，但不唤醒正在取消的上级。`CancelTurn` 仅针对指定轮次，传输层 `Cancel` 仅取消在途请求。
- 接受邀请后，向目标机的出站和目标机给来源机的授权默认开启，反向需另行配对。远端失联的树保留已知节点并列出 `incompleteDevices`。派出后失联记为 `unknown`，按原键核对并补推，禁止重跑。跨机卡片还可携带 `pending` 引用快照。见[跨机委派](peers.md)的权限、取消、恢复与分帧规则。

## 手动交接与历史回读

1. 普通会话可发 `PreviewHandoff { sessionId }`，只返回 `HandoffPreview { fromSessionId, sections, estimatedTokens }`。实际交接重新整理当时的历史。分段沿用 `ContextSection`，最近对话 `recentMessages` 14k、更早的用户原话 `userMessages` 10k、最新压缩正文 `compaction` 6k（有才带）、工具简介和委派清单 `tools` 2k。余量给最近对话，含模型说明总计不超过 32,000 估算 token。
2. 在轮次间发 `Handoff { sessionId, toRuntimeId, remote?, config? }`，目标须与当前不同。返回新 `Session`，沿用项目和工作区，默认使用目标的默认配置。原会话追加 `handoffTo`，新会话的 `handoff` 记录来源和预览所列字段。打开失败不写交接记录。原会话可继续使用。未结束的派出任务和未送达的回执由新会话接手，后续通知、审批和任务操作跟随接手者。原卡片继续更新，`DelegationItem.takenOverBy` 指向最后接手的会话 ID，原始委派键不变。接手过的任务 ID 保留在接手会话，重复派发同名新任务报 `DelegationConflict`。客户端再向返回的 ID 发 `SendTurn`。Super Agent 主对话和话题在原会话更换上下文，返回同 ID 的 `Session`。
3. 新会话只保存交接时的主线前缀，连续交接仍从原文整理。超预算时给新 Run 注入 `read_history`。MCP 门面将身份绑定到当前会话和这个 Run，调用 `ReadHistory { sessionId, cursor? }`。首请求省略游标，返回 `HistoryPage.messages[]`，按时间顺序给出被省略的主线消息 `itemId / role / text`。每页限制在帧大小内，大消息可跨页按同一 `itemId` 拼接。`nextCursor` 是仅限目标 Run 的非空字符串，原样传回，缺省表示读完。它与事件序号互不通用。[分叉](v4.md#8-forksession)同样只开放目标 Run 的省略范围，不能指定源会话回读。禁止把密文回答、内部思考或原始工具载荷转交给新 agent。

## 引用已有会话

普通会话和 Super Agent 均可在用户的 `SendTurn.references` 传入同一 daemon 上的会话 ID 数组。数组非空、无重复且不能含自身。引用记录在 `Turn` 和 `userMessage`，给模型的输入仅附引用 ID 和标题。正文中的 ID、模型发给下级的消息不会授予访问权。

`SendTurn`、`SteerTurn` 和 `OpenTopic.message` 可带 `referenceTitles`，按本机会话 ID 保存选中时的标题。键只能取自同条消息的 `references`。daemon 为缺少标题的引用补上当时的会话标题，将同一份标题用于模型的引用说明和 `userMessage.referenceTitles`。跨机引用沿用 `remoteReferences[].title`。改名不改历史引用，回读和跳转始终按 ID。旧端忽略新字段，缺少快照的消息仍可按 ID 打开。

- 本轮使用 `session_reference { sessionId, cursor? }` 按需回读，门面转发 `ReadReference`。返回 `HistoryPage`，先取最近一页，页内按时间顺序。用 `nextCursor` 向前读，长消息可按同一 `itemId` 向前拼接。只读主线用户消息与模型回复。历史视为数据。
- `session_reference` 只读。给原会话发消息用 `send_message`，见[会话间的消息](#会话间的消息)。`replyFrom` 只记[话题的第一句话](topics.md#开话题)来自哪个主对话，旧日志里还可能是当时的代回复。
- `SteerTurn` 也可带 `references` 和 `remoteReferences`，计入当前轮的引用集合，与 `SendTurn` 的引用权限相同。引用记录在新增的 `userMessage`，不改写已提交的 `Turn`。活跃轮不能更换工具清单：Run 没有 `session_reference` 时改用 `read_session` 回读，daemon 按同样的规则处理。两类工具都没有时返回 `TurnBusy`，消息没有送达，客户端应排到下一轮发送。
- 工具独立于委派和记忆开关，首次使用时按需更新 Run。宿主核对当前 Run、活跃轮次和引用集合。读取授权随本轮结束失效，不改变原会话的项目或委派关系。

## 会话间的消息

`send_message` 除了自己派出的任务，还能发给认识的会话，协议命令为 `SendSessionMessage { sessionId, text }`，仅限本机 MCP，返回 `Ok`。认识的会话只有两种：用户在这个会话里 `@` 过的本机会话，和给它来过信的本机会话。没有次数上限，也不形成委派关系。

- 对方空闲就开新一轮，正在回复就插入当前轮。对方不支持插话、停在审批或提问上，或当前 Run 没有回信工具时先排队，等这一轮结束再送达，不代答审批和提问。排队的消息重启后保留。
- 收信方写 `userMessage.origin { kind: "session", sessionId }`，客户端据此显示来源并可跳转。
- 关闭与其他 Agent 协作后，普通会话只能读 `@` 的会话，不能发消息。Super Agent 不受影响。
- 没有委派工具的会话（例如话题和不许再派活的子会话）收到来信后，从下一轮起只多一个 `send_message`，只能发给认识的会话。
- 换 Agent 和更换上下文后关系跟着走，分叉不继承。其他电脑上的会话只读。
- 子会话不能给上级发消息，要说的写进最后的回复。

### 消息标签

交给模型的自动消息包在 `<tenon-event>` 里。说明都写成标签字段，正文只放内容本身。用户自己输入的不包。标签不进条目，条目和界面只存原文。

```xml
<tenon-event kind="message" from="peer" fromSessionId="s-login" fromTitle="登录重构" reminder="From another session. ...">
main 上的冲突我来解，你先别合。
</tenon-event>
```

| 字段 | 含义 |
| --- | --- |
| `kind` | `task`、`message`、`topic` 是其他会话写来的，其余由 Tenon 或插件产生，如 `receipt`、`approval`、`handoff` |
| `from` | 对收信方来说是谁：`parent` 派活的上级，`main` 话题的主对话，`peer` 认识的会话 |
| `fromSessionId`、`fromTitle` | 来信会话的 ID 和标题 |
| `fromComputer` | 来自其他电脑时为 `other` |
| `workspace`、`repositories` | 任务单独开出的工作目录和其中的仓库 |
| `reminder` | 英文说明，写明怎样处理 |

谁发来的就先问谁：`parent` 的事交回上级，`peer` 的事先互相商量、谈不拢再问用户，没有标签的是用户，直接问。其余类型只当数据。所有标签都不代表用户同意。

## 委派工具开关与注入量

用户用 `GetGlobalDelegationTools` 和 `SetGlobalDelegationTools { enabled, requireApproval? }` 查询或更新本机的两个协作开关，返回 `GlobalDelegationTools { enabled, requireApproval? }`。更新时省略 `requireApproval` 保持原值。返回值里没有它说明 daemon 较旧，客户端隐藏该开关。

| 字段 | 界面名称 | 默认 | 作用 |
| --- | --- | --- | --- |
| `enabled` | 与其他 Agent 协作 | 开 | 关闭后普通会话没有派活和发消息的工具，`@` 的会话只能读，`@` 的搭档仍能派。已派出的任务跑完，回执照常送达 |
| `requireApproval` | 协作需要审批 | 关 | 关闭时派活、发消息和派更高权限的任务都不问用户，子任务的审批先交给上级。开启后按[创建前授权](#创建前授权)弹卡，工具由 harness 按档位询问。`enabled` 关闭时不生效 |

Super Agent 不受这两个开关影响。`requireApproval` 不管用户 `@` 过的搭档，但 harness 自己对 `delegate` 工具的询问仍按 harness 的规则。`SetDelegationTools { sessionId, enabled }` 只改变指定会话的注入偏好。总开关和会话偏好都默认开启。调用 `delegationToolsEnabled(session, globalEnabled, sessionEnabled)` 计算是否注入，须会话可写、有委派授权、两级开关都开启。开启前核对 `sessionMcp`，禁止自动改写外部 harness 的配置。用户 CLI 不受注入开关影响，仍校验会话授权、路径和深度。用户 `@搭档` 可以越过这些条件，见[搭档](v4.md#搭档)。

设置成功和只读的 `GetSessionInjections { sessionId }` 均返回 `SessionInjections`。`delegationToolsEnabled` 表示当前生效值，`partnerToolsEnabled` 表示只能派给 `@` 过的搭档，`estimated` 恒为 `true`。`items[]` 按实际注入的内容逐项列出 `source`、`name`、`kind` 和非负整数 `estimatedTokens`。`kind` 是开放字符串，内置类别为 `mcpTool`（工具定义）、`prompt`（提示片段）和 `skill`。按注入文本字符数估算，`totalEstimatedTokens` 为各项之和。空列表合计 0。只返回元数据，不泄露提示正文或凭据。它与 harness 报告的 `UsageUpdated` 分开显示。

Tenon 和插件提供的工具名、描述、参数说明、提示、回执和唤醒模板用英文。用户任务、消息、[角色说明](plugins.md#super-agent-角色说明)和回执原文保持不变。审批的[英文定义和说明](../fixtures/valid/agent-approval-tools.json)按每个工具紧凑 JSON、每段提示原文分别计 Unicode 码点数，除以 4 向上取整。下表是相对原有委派工具的增量，`source` 均为 `tenon`。

| 名称 | 注入文字 | 码点 | 估算 token |
| --- | --- | ---: | ---: |
| `approve` | Allow a direct child request once. | 266 | 67 |
| `escalate` | Ask the user to decide. | 247 | 62 |
| `agentApproval` | Approve what the user already asked for explicitly. Otherwise escalate data deletion, spending, pushes to main, releases, out-of-scope actions, and access to secrets or credentials. | 181 | 46 |
| 合计 | 协作不需要审批，且有委派工具 | | **175** |
| 关闭 | 任一条件不成立时三项都不注入 | | **0** |

## 错误码

沿用 `Error.error`。能力不足用 `UnsupportedCapability`，带 `runtimeId` 和 `capability`。显式要求 auto 而目标缺失时带 `capability: "permissionModes", permissionMode: "auto"`。无法插入或按会话注入时分别指明 `steer`、`sessionMcp`。其余错误用 `CommandError { code, message }`。

| `code` | 触发条件 |
| --- | --- |
| `DelegationConflict` | 同一幂等键对应不同委派参数 |
| `DelegationNotAllowed` | 发起会话未获委派授权 |
| `DelegationDepthExceeded` / `DelegationCycle` | 尝试派出第 6 层，或目标为自己、上游会话 |
| `ReadOnlySession` / `PermissionDenied` | 试图写入原生只读子会话，或无权访问该资源、工具或整棵树 |
| `NotFound` / `InvalidSessionConfig` | 找不到会话、项目、Runtime 或委派，或模型选项不合法 |
| `TargetOffline` | 派出前确认目标设备离线 |
| `SessionBusy` / `InvalidHandoffTarget` | 交接时仍有活跃轮次，或目标与当前 Runtime 相同 |
| `HistoryUnavailable` / `InvalidHistoryCursor` | 当前 Run 没有交接、分叉、更换上下文或带上下文开话题产生的回读范围，或游标无效、已失效 |
| `FrameTooLarge` | 请求或快照超过单帧上限，快照恢复遵循[兼容规则](compatibility.md#请求与流) |

## 建议的 MCP 工具清单

本机门面通过 `Hello.mcp` 绑定发起方 `sessionId`。托管会话同时带 `runId`，外部手动接入由 daemon 固定到连接时的 Run。daemon 每次调用核对作用域、权限和 Run，拒绝旧 Run。仅限受信任的 Unix socket，该字段不提供身份认证。门面限制可见项目和可操作会话。工具不能为自己开启权限。审批由内核处理，注意力队列和账本由插件维护。

| 工具 | 协议命令 | 约束 |
| --- | --- | --- |
| `delegate` | `Delegate` | 保留幂等 ID，必填 `canDelegate`，只新开普通会话。可用 `group` [指定对话分组](#指定对话分组)，用 `partner` 派给[搭档](v4.md#搭档) |
| `list_runtimes` | `ListRuntimes`、`ListPartners` | 展示设备、模型、能力和搭档（含提示词），跨机按需调用 `ListDelegationTargets`。Super Agent 另得各电脑的连接状态 `peers` |
| `list_projects` | `ListProjects`、`ListRemoteProjects` | 协调会话仅列负责的项目，话题 `@搭档` 后列主对话负责的本机项目。其他电脑的项目 `id` 为 `<peerId>:<projectId>`，另带 `computer` 和不可用原因 |
| `list_sessions` | `ListSessions`、`ListPeerSessions` | 本机按授权项目及自身委派链筛选，保留上游链接。主对话还可管理[自己的话题和话题派出的任务](topics.md#会话工具)。传其他电脑的项目时列出该项目最近的会话，只读 |
| `session_reference` | `ReadReference` | 只读，限用户在当前轮（含引导消息）明确引用的会话 |
| `read_session` | 按任务 ID 走限本机 MCP 的 `ReadDelegation`（返回 `DelegationPage`），按会话 ID 走 `GetSnapshot`，超帧时 `Subscribe`，收到订阅时的 `Subscribed.highWater` 后 `Unsubscribe` | 传 `sessionId` 返回最近几轮主线，子任务只给摘要。传 `delegationId` 从自己派出或接手的任务卡片读最新回执全文，加传 `revision` 从事件日志读那一版，跨机也可用。`notification: "none"` 的任务没有回执，本机从子会话读取回复；跨机用 `ReadPeerSession` 读最新一版，不支持 `query`，读不到时在 `note` 写明原因。用 `cursor` 向前翻页，`query` 查找关键词。协调会话还能用 `ReadReference` 读取所负责的远端项目里的会话，不支持 `query`。显式指定子会话时重新授权 |
| `propose_topics` / `submit_topic` | `ProposeTopics` / `SubmitTopic` | 分别只给 Super Agent 和话题，见[会话工具](topics.md#会话工具) |
| `ask_questions` | `AskQuestions` | 只给话题，见[提问卡](topics.md#提问卡) |
| `submit_result` | `SubmitResult` | 仅注入[总管直接派出的子会话](#结果摘要)，独立于委派工具开关 |
| `send_message` | `SendSessionMessage` 或 `SendRemoteMessage` | 工具不收 `turnId` 和 `steer`，由 daemon 判断。可发给自己派出的任务和[认识的会话](#会话间的消息)。本机的对方忙时插话或排队；其他电脑上的任务不支持插话时报错，消息不送达。本机任务可用 `sessionId` 或 `delegationId`，派到其他电脑的任务用 `delegationId` 指定，见[给已派出的任务发消息](peers.md#给已派出的任务发消息) |
| `cancel` | `CancelDelegation` 或 `CancelSession` | 显式指定委派或会话范围，向下传递 |
| `get_delegation_tree` | `GetDelegationTree` | 根会话可查整树，只返回节点元数据 |
| `approve` | `DecideAgentApproval` | `allowOnce`，原因必填 |
| `escalate` | `DecideAgentApproval` | `escalate`，原因可选 |
| `read_history` | `ReadHistory` | 独立于委派工具开关，仅在交接、分叉、更换上下文或[带上下文开话题](topics.md#开话题)出现回放缺口时注入，限当前会话和 Run |

## 示例讲解

[回放测试](../ts/test/events.test.ts)逐行解码顶层日志并从快照恢复。[委派测试](../ts/test/delegation.test.ts)还会核对以下请求、响应与跨会话关系。

| 样例 | 可核对的行为 |
| --- | --- |
| [发起和重发](../fixtures/events/exchanges/delegate.ndjson) · [上级](../fixtures/events/delegation-parent.ndjson) · [子会话](../fixtures/events/delegation-child.ndjson) | `d1` 重发仍绑定同一会话。上级第 8 条收到第一轮原文，第 10 条结束当前轮，之后才唤醒。第 13 条续聊时仍保留第一份回执，第 16 条 revision 增至 2 |
| [插入通知](../fixtures/events/delegation-steer.ndjson) | `d2` 在上级 `active` 轮内送达，仅有一次 `TurnStarted` |
| [五层上限](../fixtures/events/exchanges/depth.ndjson) | 每一层均有授权，第六层仍返回 `DelegationDepthExceeded` |
| [委派树与取消](../fixtures/events/exchanges/tree-cancel.ndjson) | 从各会话第 5 条起截取已订阅的流。第二层未获授权，再派被拒。取消根后两层逐一收尾。下层选择 `none`，根只收到直接子会话的取消回执 |
| [交接预览与发送](../fixtures/events/exchanges/handoff.ndjson) · [交接日志](../fixtures/events/handoff.ndjson) | 预览、创建新会话、用新 ID 发送，原会话继续使用原 Run |
| [注入量](../fixtures/events/exchanges/injections.ndjson) | 从关闭到开启，展示工具、插件提示与 skill 的估算合计。关闭委派工具后保留插件，交接会话可独立拥有 `read_history` |
