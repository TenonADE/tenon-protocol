# Super Agent 的工作目录与话题

[Schema](../schema/v1/commands.schema.json) · [能力协商](compatibility.md#v4-话题) · [命令样例](../fixtures/events/exchanges/topics.ndjson) · [工具样例](../fixtures/events/exchanges/topic-tools.ndjson) · [主对话日志](../fixtures/events/topic-main.ndjson) · [话题日志](../fixtures/events/topic-session.ndjson) · [提问卡命令](../fixtures/events/exchanges/question-batch.ndjson) · [提问卡日志](../fixtures/events/question-batch.ndjson)

Super Agent 的主对话负责派活和跟进，需要单独聊清楚的事开成话题。话题是同一台电脑上的普通可写会话，`Session.topicOf` 为所属 Super Agent 的会话 ID。以下命令都发给 Super Agent 所在的 daemon，除注明外要求 `topics`。

| 命令 | 调用方 | 成功返回 | 幂等键 |
| --- | --- | --- | --- |
| `CreateSession`（绑定 coordinator） | 用户 | `Session` | 请求 ID |
| `OpenTopic` | 用户 | 话题的 `Session` | 请求 ID，开始提议时另按提议项 |
| `ProposeTopics` | Super Agent，经 MCP 门面 | `Ok` | 请求 ID |
| `SubmitTopic` | 话题，经 MCP 门面 | `Ok` | 请求 ID |
| `AskQuestions` | 话题，经 MCP 门面，另要求 `questionBatches` | `Ok` | 请求 ID |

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
- 话题的 `canDelegate` 恒为 false。`Delegate`（含 CLI）和开启委派工具都报 `DelegationNotAllowed`。用户 `@` 过的[搭档](v4.md#搭档)例外：可以派到主对话负责的本机项目，回执交给话题。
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
2. `message { text, attachments?, references?, referenceTitles?, remoteReferences?, resourceReferences?, partners? }` 是第一条消息，各字段规则和所需能力同 `SendTurn`。省略时只创建，不开始轮次。
3. 省略 `runtimeId` 时沿用主对话的 Runtime 和 `remote`。指定时在本机的这个 Runtime 上运行。
4. 省略 `config` 时，同一 Runtime 沿用主对话的整份配置，换 Runtime 只带主对话的 `permissionMode`。传入时整份采用。Runtime 不支持所选配置时按 [`sessionConfigError`](events.md#配置随新一轮生效) 报错，不自动换档。
5. 话题的权限可以高于主对话，包括开始提议（`proposal`）时。没给 `config` 时沿用主对话的配置，换了 Agent 只带对方支持的档位，不支持就用它的默认档。`unattended` 总是从 false 开始。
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
| `SessionBusy` | 旧话题正在回复、有待答请求或后台子任务，等待中的[提问卡](#提问卡)不算 |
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

## 提问卡

Agent 一次提一批互不依赖的决策问题，合成一张卡写进对话，随后结束本轮。用户可以答全部、答一部分，也可以不理会、直接发消息。它和 harness 自带的阻塞式提问 `question` 条目是两回事，后者的契约不变。

### 提问

`AskQuestions { sessionId, questions[] }`，`sessionId` 必须是调用方自己，成功返回 `Ok`。

| 字段 | 内容 | 上限（Unicode 码点） |
| --- | --- | --- |
| `questions[]` | 问题 | 1 至 4 题 |
| `question` | 问题原文 | 300 |
| `title` | 短名，处理后显示记录用 | 30 |
| `options[]` | 选项，第一项就是推荐 | 2 至 3 个 |
| `options[].label` | 选项名称，同一题内不重复，比较时忽略首尾空白 | 80 |
| `options[].description` | 一句取舍 | 200 |

各项都必填，不能全为空白，不合格时请求解码失败。选项里不含“自己输入”，客户端固定加在最后，也不预先替用户选。

成功时写一条 `questionBatch`，带当前 `turnId`，`status` 为 `pending`。一个会话同时最多有一张等待中的卡，已有时报 `SessionBusy`。写卡不结束轮次，由工具说明和返回值要求 Agent 随即结束本轮。

### 状态

| `status` | 含义 | `results` |
| --- | --- | --- |
| `pending` | 等用户处理 | 不出现 |
| `answered` | 至少答了一题 | 必填，与 `questions` 逐项对应 |
| `skipped` | 用户没有回答，直接发了消息 | 不出现 |

`results` 的每一项是 `{ option }`（所选选项的下标，从 0 开始）、`{ text }`（自己输入，最多 2,000 个 Unicode 码点）或 `{}`（没答）。

- 卡片独立于发起它的轮次和 Run。这一轮取消、失败，或 daemon 重启，都不改变等待中的卡，之后仍可回答。
- 等待中的卡计入“需要你”，与审批、提问一致。无人值守不会替用户回答。
- 其他地方说的“待答请求”不含提问卡：它不影响归档、忙碌判断和 `continueFrom`。会话归档后卡片跟着隐藏，不计入“需要你”，恢复后照常可答。用 `continueFrom` 开新话题时，卡片留在旧话题里，不带到新话题。

### 回答和跳过

用户可以直接点“跳过”。`SkipQuestion` 按条目 ID 结束整张卡，向 Agent 说明用户没有选择，原问题保留在消息流。已处理或已被占用的卡返回 `NotPending`。随普通消息发送的 `skipQuestions` 只处理其中点名的卡，缺省时沿用原有行为。

回答随用户的下一条消息提交。`SendTurn` 和 `SteerTurn` 可带 `answers { itemId, results }`，此时 `text` 可以为空串。`results` 至少答一题，一题没答时不带 `answers`，按普通消息发送。附件、引用、配置、排队、插话和按请求 ID 重发都沿用原有规则。客户端可用 `isValidBatchResults(questions, results)` 核对。

1. `answers` 只接受用户客户端和 CLI 发来的，从 MCP 发来时报 `PermissionDenied`。
2. 用户亲自发的消息不带 `answers` 时，等待中的卡变为 `skipped`。发给模型的仍是原话，不附说明。Super Agent 或其他会话发来的消息、插件唤醒和 daemon 的自动消息都不改变卡片。
3. 卡片的 `ItemUpdated` 和这条 `userMessage` 在同一事务写入，卡片在前。`SendTurn` 随 `TurnStarted` 写入，`SteerTurn` 在原生端确认送达后写入。
4. 插话等待确认期间，卡片由这次回答占用，其他回答报 `NotPending`。不带 `answers` 的插话只跳过受理时已在等待的卡，不影响确认前才写入的新卡。
5. 两台设备同时回答时只有一个成功，另一个报 `NotPending`，整条消息不发送。客户端把用户另写的话退回输入框。
6. 客户端本地排队的消息中，带 `answers` 的不受等待中的卡片阻挡，本轮结束后先发。卡片出现前排队的普通消息等卡片处理后再发，以免跳过用户还没看到的问题。

| 错误码 | 触发条件 |
| --- | --- |
| `NotFound` | `itemId` 不是本会话的 `questionBatch` |
| `NotPending` | 卡片已回答、已跳过，或正被另一次插话占用 |
| `InvalidArguments` | `results` 的项数与题数不同，或 `option` 超出该题的选项 |

### 没有送达时

- 命令被拒绝，或插话没有送达、返回 `SteerUnconfirmed` 时，卡片一直是 `pending`，不用恢复。`SteerUnconfirmed` 仍不能自动重发，由用户核对后再答。
- `SendTurn` 已开始新一轮，但原生端没有收到输入时，daemon 在这一轮的 `TurnEnded` 之前，把这条消息回答或跳过的卡用 `ItemUpdated` 恢复为 `pending`，去掉 `results`。判断条件与收回待送达的回执相同。已写入的 `userMessage` 保留，用户可以重新回答。
- 其他情况下卡片不再变回等待。收到输入后才失败、取消或因重启中断的轮次，回答仍然有效。

### 用户消息

带回答的 `userMessage` 有 `answersTo { itemId, text? }`，指向卡片。

- `userMessage.text` 和 `Turn.text` 是 daemon 拼成的全文，也是发给模型的内容，不为空。先逐题列出问题和回答，没答的写 `(no answer)`，再空一行接用户另写的话。这是用户原话，不加 `<tenon-event>` 标签。

```text
Q: 首版支持哪种格式？
A: CSV
Q: 数据很多时怎么导出？
A: (no answer)
Q: 谁可以导出？
A: 管理员，加上财务两个人

先做最简单的版本。
```

- `answersTo.text` 是用户另写的话，没有时省略。客户端只用它画气泡，省略且没有附件时不画，回答显示在卡片上。
- 历史回读、整理上下文、引用和 `quotes.md` 照常使用 `text`，不必另查卡片。带回答的消息算用户亲自发的消息，之后可以交回。

## 交回结论

`SubmitTopic { sessionId, conclusion, evidence?, noEvidenceReason?, tasks?, files? }`，`sessionId` 必须是调用方自己。

| 字段 | 内容 | 上限（Unicode 码点） |
| --- | --- | --- |
| `conclusion` | 结论，必填 | 4,000 |
| `evidence` | 证据，至少一条 | 20 条，每条 1,000 |
| `noEvidenceReason` | 没有证据的原因，与 `evidence` 恰好给一项 | 300 |
| `tasks` | 还要做的事，每件为 `{ title, request, decision? }`，`decision` 是还要用户决定的 | 10 件，三项依次为 80、1,000、300 |
| `files` | 写过的文件，绝对路径或相对工作目录 | 50 个，不重复，每个 1,024 |

1. 话题里还没有用户亲自发的消息时报 `InvalidArguments`。Super Agent 写的第一句（带 `replyFrom`）、会话间消息和 daemon 的自动消息不算，用户只发附件的消息算。
2. 格式不合格或 `files` 中有不存在的文件时也报 `InvalidArguments`，`message` 说明哪一项要改，供模型补全。
3. 有等待中的[提问卡](#提问卡)时报 `SessionBusy`。以上报错都不写条目、不更新记录。
4. 成功时更新记录目录，再在同一事务里向话题和主对话各写一条 `topicResult`，内容相同，`revision` 从 1 起逐次加 1。返回 `Ok` 表示已保存，不表示主对话已收到。
5. 记录目录 `recordPath` 是 `<工作目录>/topics/<日期-标题>/` 的绝对路径。每个话题只有一个，再次交回时更新其中的文件，路径不变。
6. 每次交回各写一条新条目，不改旧条目的内容。同一 `topicSessionId` 中 `revision` 最大的一条为准。
7. `tasks` 在协议里可选，MCP 工具要求必填，没有时传 `[]`。协调插件从主对话的 `topicResult` 读取并记账，按 `topicSessionId` 和 `revision` 去重。`topicResult.openIssues` 只出现在旧记录里，客户端照常显示，不再写入。

两条 `topicResult` 都带 `topicSessionId` 和 `mainSessionId`，点击时打开另一边的会话，用 `topicSessionId` 和 `revision` 找到对应条目。`status` 固定为 `completed`。

| 位置 | `turnId` | `deliveredToTurnId` |
| --- | --- | --- |
| 话题 | 交回时的话题轮次，必填 | 不出现 |
| 主对话 | 不出现 | 省略表示未送达，有值表示已由该轮收到 |

### 送达主对话

- 主对话空闲时开新一轮，`TurnStarted` 不带 `userMessage`。正在回复时插入当前轮。Runtime 不支持 `steer` 时等本轮结束。
- 消息带结论、`tasks` 和 `recordPath`，不带证据。主对话有未结束的委派时一并列出，每项为名称，加上本机的 `sessionId` 或其他电脑的 `delegationId`，数量有上限，没有时省略。话题派出的任务也列入，标 `fromTopic: true`。建好会话后，主对话用 `sessionId` 跟进，回执仍交给话题。
- 插入须有原生送达确认，新开的一轮以输入已交给原生端为准，随后用 `ItemUpdated` 写入 `deliveredToTurnId`。
- 待送达的交回持久保存，重启后补发。插话送达不明时不重发，规则同[重启补发](delegation.md#重启补发)。
- 送达前又有新的交回时只送最新一版，旧版保持未送达。客户端只看最新一版的送达状态。

## 会话工具

主对话可用现有[委派工具](delegation.md#建议的-mcp-工具清单)管理自己的话题和话题派出的任务。项目范围、权限档位、审批、5 层委派上限和只读限制不变。话题对主对话只有读取权限，主对话来过信后可以用 `send_message` 回信。

- `list_sessions` 省略 `projectId` 时列出可见的话题和任务。归档后隐藏。用目标的 `sessionId` 调用 `read_session`、`send_message` 或 `cancel`。话题派出的任务仍由话题持有 `delegationId`。
- `send_message` 按[会话间的消息](delegation.md#会话间的消息)送达，已归档的会话随之恢复。
- `userMessage.origin` 记为 `{ kind: "session", sessionId: 主对话 ID }`。交给模型时用[消息标签](delegation.md#消息标签)包住正文，`from` 为 `main`。消息不算用户发言，不授予 `@搭档` 权限，不改变等待中的提问卡。
- `cancel` 沿用 `CancelSession`，停止目标当前轮次及其下级工作，不影响主对话和其他话题，不归档。

以下工具独立于委派工具开关，`tools/list` 和 `tools/call` 都核对绑定的会话和 Run。

| 会话 | 工具 | 命令 |
| --- | --- | --- |
| 启用了 coordinator 的 Super Agent | `propose_topics` | `ProposeTopics` |
| 话题 | `submit_topic` | `SubmitTopic` |
| 话题 | `ask_questions` | `AskQuestions` |
| 话题 | `read_session` | `GetSnapshot`、`Subscribe`、`Unsubscribe`，只能读 `topicOf` 指向的主对话。有委派工具时合并为同一个 `read_session`，不传 ID 仍读主对话 |
| 话题 | `memory_list`、`memory_search`、`memory_item` | `CallPluginTool`，`memory_item` 只能用 `op: "read"` |
| 话题 | `task` | `CallPluginTool`，只能用 `op: "list"` |

`propose_topics`、`submit_topic` 和 `ask_questions` 由其他会话调用时报 `PermissionDenied`，没有活跃轮次时报 `TurnNotActive`。

daemon 支持 `questionBatches` 时，话题的 Run 关闭 harness 自带的提问工具，避免出现两套。harness 无法关闭时，它发起的提问仍按 `question` 条目处理。MCP 表单不受影响。

### 读取私有记忆和任务清单

话题可以读主对话的私有记忆、负责项目的记忆和任务清单，写入都由主对话完成。

- 记忆工具在主对话绑定并启用内置记忆时提供，`task` 在主对话的内置总管插件启用时提供。话题仍不绑定 coordinator，`Session.plugins` 里看不到它，也得不到它的说明、面板和唤醒。
- 话题调用这些工具时，宿主传给插件的 `tool.call.params.sessionId` 是主对话的 ID，`scope` 取主对话的范围并带 `readOnly: true`。`projectRoot` 也取自主对话。话题不能自己指定这些值。
- 插件在 `readOnly` 时拒绝写操作，门面收到 `PluginError`。见[插件约定](plugins.md#内置插件与项目范围)。
- 用 `at` 或 `continueFrom` 开话题时，向这些插件发的 `context.collect` 用同样的 `sessionId` 和 `scope`。插件返回的是当前内容，不按截点回溯。
