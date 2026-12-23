# Super Agent 的工作目录与话题

[Schema](../schema/v1/commands.schema.json) · [能力协商](compatibility.md#v4-话题) · [命令样例](../fixtures/events/exchanges/topics.ndjson) · [工具样例](../fixtures/events/exchanges/topic-tools.ndjson) · [主对话日志](../fixtures/events/topic-main.ndjson) · [话题日志](../fixtures/events/topic-session.ndjson)

Super Agent 的主对话负责派活和跟进，需要单独聊清楚的事开成话题。话题是同一台电脑上的普通可写会话，`Session.topicOf` 为所属 Super Agent 的会话 ID。以下命令都发给 Super Agent 所在的 daemon，除注明外要求 `topics`。

| 命令 | 调用方 | 成功返回 | 幂等键 |
| --- | --- | --- | --- |
| `CreateSession`（绑定 coordinator） | 用户 | `Session` | 请求 ID |
| `OpenTopic` | 用户 | 话题的 `Session` | 请求 ID，开始提议时另按提议项 |
| `ProposeTopics` | Super Agent，经 MCP 门面 | `Ok` | 请求 ID |
| `SubmitTopic` | 话题，经 MCP 门面 | `Ok` | 请求 ID |

用户指本机或已配对的客户端和 CLI。按请求 ID 幂等是指：同一 ID、同样内容重发返回原结果，内容不同报 `RequestConflict`。

## 独立工作目录

创建 Super Agent 沿用[无项目会话](v4.md#5-cli-更新与无项目会话)，不新增命令或字段。

1. `CreateSession` 省略 `projectId`，在 `plugins` 里绑定 coordinator。daemon 分配目录 `$TENON_HOME/agents/<会话 ID>/`，登记为 `kind: "scratch"` 的 `Project`，路径见 `Project.path`。`Session.projectId` 指向它。创建时带 `projectId` 报 `InvalidArguments`。
2. 负责的项目只看绑定里的 `projectIds` 和 `remoteProjects`，不分主次，也不含工作目录。创建时两者都可省略，只负责远端项目时可以只传 `remoteProjects`。
3. 没有负责的本机项目时，daemon 把返回的 `projectIds` 写成 `[Session.projectId]`，旧读端仍能解码。客户端显示负责的项目时略去 `scratch` 项目。`SetSessionPlugins` 接受同样的写法。
4. 负责的本机项目作为额外可写目录传给 harness。绑定改变后，下一次打开 Run 时更新。
5. 只有创建时就绑定 coordinator 的会话是 Super Agent。用 `SetSessionPlugins` 给其他会话绑定 coordinator 报 `Forbidden`。Super Agent 解绑后可以重新绑定。
6. `Delegate` 省略 `projectId` 仍沿用发起会话的项目，对 Super Agent 就是它自己的目录。MCP 门面应要求它写明项目。

客户端用 `CreateSession` 的这种形式前也要确认 `topics`，旧 daemon 会拒绝没有项目的 Super Agent。

## 识别和归属

- 有 `topicOf` 的会话是话题，归到对应的 Super Agent 下。没有 `topicOf` 且绑定了 coordinator 的会话才是 Super Agent。
- `topicOf` 由 daemon 写入，之后不变。它不是委派链接：话题没有 `delegatedFrom`，不进委派树，不产生回执，取消主对话时不会一并取消。
- 从消息分出的话题另带 [`forkedFrom`](v4.md#8-forksession)，`forkedFrom.sessionId` 等于 `topicOf`，`at` 指向来源消息。其他方式不带 `forkedFrom`。
- 话题的 `canDelegate` 恒为 false。`Delegate`（含 CLI）和开启委派工具都报 `DelegationNotAllowed`。
- `projectId` 与主对话相同，共用工作目录和负责的项目。`plugins` 沿用主对话的绑定，去掉 coordinator。给话题绑定 coordinator 报 `Forbidden`。
- 主对话归档时，它的话题跟着隐藏，自身的 `archived` 不变。话题可以单独归档，没有“已结束”状态。规则见[任务管理](v4.md#10-任务管理)。
- 话题不能更换上下文，`RefreshContext` 报 `Forbidden`。上下文占用照常看 `UsageUpdated`，是否提醒由客户端判断，服务端不写条目。

## 开话题

`OpenTopic { sessionId, at?, continueFrom?, archivePrevious?, proposal?, runtimeId?, config?, title?, message? }`。`sessionId` 是 Super Agent 的主对话。

| 方式 | 字段 | 新话题的上下文 |
| --- | --- | --- |
| 从零开始 | 三个来源都省略 | 空 |
| 从主对话的消息开始 | `at`，同 `ForkSession` 的 `ForkPoint` | 按[更换上下文](v4.md#14-用量记录和更换上下文)的规则拼成，只含截点（含）之前的主线，更早的内容用 `ReadHistory` 回读 |
| 接着旧话题开 | `continueFrom`，可带 `archivePrevious: true` | 同样按更换上下文的规则拼成，取自旧话题的主线，更早的内容用 `ReadHistory` 回读 |
| 开始一项提议 | `proposal { itemId, topicId }` | 空，随即发出提议的第一句话 |

1. `at`、`continueFrom` 和 `proposal` 最多给一项。`archivePrevious` 只能和 `continueFrom` 一起用。`proposal` 不能带 `title` 和 `message`。违反时请求解码失败。
2. `message { text, attachments?, references?, remoteReferences? }` 是第一条消息，各字段规则和所需能力同 `SendTurn`。省略时只创建，不开始轮次。
3. 省略 `runtimeId` 时沿用主对话的 Runtime 和 `remote`。指定时在本机的这个 Runtime 上运行。
4. 省略 `config` 时，同一 Runtime 沿用主对话的整份配置，换 Runtime 只带主对话的 `permissionMode`。传入时整份采用。Runtime 不支持所选配置时按 [`sessionConfigError`](events.md#配置随新一轮生效) 报错，不自动换档。
5. 开始提议（`proposal`）时，话题的实际权限不能高于主对话，用 `higherPermission(主对话, 话题)` 判断，超出报 `PermissionDenied`。例如主对话为 `auto` 时不能用只支持 `full-access` 的 Pi。用户用其他三种方式开话题时自己选定配置，可以高于主对话。`unattended` 总是从 false 开始。
6. 传了 `title` 时 `titleSource` 为 `user`。提议的标题记为 `delegation`，自动命名不会覆盖。都没有时按[自动命名](v4.md#12-自动命名和输入建议)处理。
7. 从消息开始时截点规则同 `ForkSession`。主对话正在回复时也可以开，截点本身须已落定。不使用 Runtime 的原生分叉，无论 `capabilities.fork` 如何、是否换了 Runtime。`forkedFrom` 记录来源和截点，`method` 恒为 `replay`，`replayBudgetTokens` 为更换上下文的总量上限 16,000，`replayedTokens` 等于第一个条目的 `estimatedTokens`。`ReadHistory` 不能读到截点之后的内容。
8. 用 `at` 或 `continueFrom` 开的话题，第一个条目是 `contextRefresh`，`trigger` 为 `manual`，列出带过来的内容。用 `continueFrom` 时，旧话题须空闲。

daemon 在同一事务里写入新会话的 `SessionCreated` 和 `RunStarted`、`archivePrevious` 的归档，以及提议条目的更新。任何一步失败都不留下话题，也不归档旧话题。提交后再发送第一条消息。此时发送失败不影响 `OpenTopic` 的结果，话题保留，原因写在话题的日志里。

| 错误码 | 触发条件 |
| --- | --- |
| `Forbidden` | `sessionId` 不是 Super Agent，包括它本身是话题 |
| `ReadOnlySession` | `sessionId` 是原生只读子会话 |
| `NotFound` | 会话、Runtime、`continueFrom`、提议条目或提议项不存在 |
| `InvalidArguments` | `continueFrom` 不是这个 Super Agent 的话题 |
| `InvalidForkPoint` | `at` 无效、跨会话或尚未落定 |
| `SessionBusy` | 旧话题正在回复、有待答请求或后台子任务 |
| `PermissionDenied` | 开始提议时，权限高于主对话 |
| `ContextRefreshFailed` | 用 `at` 或 `continueFrom` 时，打不开带整理内容的新会话 |

对 Super Agent 或话题调用 `ForkSession` 一律报 `Forbidden`。客户端应改用带 `at` 的 `OpenTopic`，话题上不提供分出操作。

## 提议话题

`ProposeTopics { sessionId, topics[] }` 一次提 1 至 5 个。每项为 `{ title, message, toDecide }`，依次是标题、第一句话和要定的事，最多 80、2,000 和 300 个 Unicode 码点，不能全为空白。`sessionId` 必须是调用方自己。

成功时在主对话写一条 `topicProposal`，带当前 `turnId`，`status` 固定为 `completed`。它不等待用户，不算待答请求，不进“需要你”，也不影响归档和忙碌判断。Super Agent 不会收到用户是否开始的通知。

`topicProposal.topics[]` 由 daemon 分配 `id`，每项各有状态：

| `topicSessionId` | 状态 | 客户端 |
| --- | --- | --- |
| 省略 | 未开始 | 显示 harness、模型选择和“开始” |
| 有值 | 已开始，不再变回未开始 | 打开这个话题，它可能已归档 |

用户点“开始”时，客户端发 `OpenTopic { sessionId, proposal: { itemId, topicId }, runtimeId?, config? }`。

- 提议项 `(sessionId, itemId, topicId)` 是持久幂等键。已开始的项再次请求，不论请求 ID、`runtimeId` 和 `config` 是否相同，都返回原话题的当前 `Session`。同时到达的请求等待同一次创建。创建失败时该项仍未开始，可以重试。
- 创建成功时用 `ItemUpdated` 写入 `topicSessionId`，与新会话在同一事务提交。
- 第一句话由 Super Agent 所写，`Turn.replyFrom` 和 `userMessage.replyFrom` 记主对话的 ID。客户端据此标明作者，导出用户原话时略去带 `replyFrom` 的消息。

## 交回结论

`SubmitTopic { sessionId, conclusion, evidence?, noEvidenceReason?, openIssues?, files? }`，`sessionId` 必须是调用方自己。

| 字段 | 内容 | 上限（Unicode 码点） |
| --- | --- | --- |
| `conclusion` | 结论，必填 | 4,000 |
| `evidence` | 证据，至少一条 | 20 条，每条 1,000 |
| `noEvidenceReason` | 没有证据的原因，与 `evidence` 恰好给一项 | 300 |
| `openIssues` | 遗留问题 | 5 条，每条 200 |
| `files` | 写过的文件，绝对路径或相对工作目录 | 50 个，不重复，每个 1,024 |

1. 话题里还没有用户亲自发的消息时报 `InvalidArguments`。Super Agent 写的第一句（带 `replyFrom`）和 daemon 的自动消息不算，用户只发附件的消息算。
2. 格式不合格或 `files` 中有不存在的文件时也报 `InvalidArguments`，`message` 说明哪一项要改，供模型补全。报错时不写条目、不更新记录。
3. 成功时更新记录目录，再在同一事务里向话题和主对话各写一条 `topicResult`，内容相同，`revision` 从 1 起逐次加 1。返回 `Ok` 表示已保存，不表示主对话已收到。
4. 记录目录 `recordPath` 是 `<工作目录>/topics/<日期-标题>/` 的绝对路径。每个话题只有一个，再次交回时更新其中的文件，路径不变。
5. 每次交回各写一条新条目，不改旧条目的内容。同一 `topicSessionId` 中 `revision` 最大的一条为准。

两条 `topicResult` 都带 `topicSessionId` 和 `mainSessionId`，点击时打开另一边的会话，用 `topicSessionId` 和 `revision` 找到对应条目。`status` 固定为 `completed`。

| 位置 | `turnId` | `deliveredToTurnId` |
| --- | --- | --- |
| 话题 | 交回时的话题轮次，必填 | 不出现 |
| 主对话 | 不出现 | 省略表示未送达，有值表示已由该轮收到 |

### 送达主对话

- 主对话空闲时开新一轮，`TurnStarted` 不带 `userMessage`。正在回复时插入当前轮。Runtime 不支持 `steer` 时等本轮结束。
- 消息带结论、遗留问题和 `recordPath`，不带证据。主对话有未结束的委派时一并列出，每项为名称，加上本机的 `sessionId` 或其他电脑的 `delegationId`，数量有上限，没有时省略。
- 插入须有原生送达确认，新开的一轮以输入已交给原生端为准，随后用 `ItemUpdated` 写入 `deliveredToTurnId`。
- 待送达的交回持久保存，重启后补发。插话送达不明时不重发，规则同[重启补发](delegation.md#重启补发)。
- 送达前又有新的交回时只送最新一版，旧版保持未送达。客户端只看最新一版的送达状态。

## 会话工具

以下工具独立于委派工具开关，`tools/list` 和 `tools/call` 都核对绑定的会话和 Run。

| 会话 | 工具 | 命令 |
| --- | --- | --- |
| 启用了 coordinator 的 Super Agent | `propose_topics` | `ProposeTopics` |
| 话题 | `submit_topic` | `SubmitTopic` |
| 话题 | `read_session` | `GetSnapshot`、`Subscribe`、`Unsubscribe`，只能读 `topicOf` 指向的主对话 |
| 话题 | `memory_list`、`memory_search`、`memory_item` | `CallPluginTool`，`memory_item` 只能用 `op: "read"` |
| 话题 | `task` | `CallPluginTool`，只能用 `op: "list"` |

`propose_topics` 和 `submit_topic` 由其他会话调用时报 `PermissionDenied`，没有活跃轮次时报 `TurnNotActive`。

### 读取私有记忆和任务清单

话题可以读主对话的私有记忆、负责项目的记忆和任务清单，写入都由主对话完成。

- 记忆工具在主对话绑定并启用内置记忆时提供，`task` 在主对话的内置总管插件启用时提供。话题仍不绑定 coordinator，`Session.plugins` 里看不到它，也得不到它的说明、面板和唤醒。
- 话题调用这些工具时，宿主传给插件的 `tool.call.params.sessionId` 是主对话的 ID，`scope` 取主对话的范围并带 `readOnly: true`。`projectRoot` 也取自主对话。话题不能自己指定这些值。
- 插件在 `readOnly` 时拒绝写操作，门面收到 `PluginError`。见[插件约定](plugins.md#内置插件与项目范围)。
- 用 `at` 或 `continueFrom` 开话题时，向这些插件发的 `context.collect` 用同样的 `sessionId` 和 `scope`。插件返回的是当前内容，不按截点回溯。
