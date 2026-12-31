# 会话事件 v2

[业务协议 v4](v4.md) 沿用这一条目模型。[委派、回执与手动交接](delegation.md)也使用本页的新增、替换和追加事件。

一个会话一份只追加的日志。界面按条目首次出现的顺序展示，每个条目只占一个位置。同一个工具从等待审批到运行、结束，始终使用同一个条目 ID。协议定义见 [items](../schema/v1/items.schema.json)、[events](../schema/v1/events.schema.json) 和 [commands](../schema/v1/commands.schema.json)。

## 回放与快照

以 [流式回复](../fixtures/events/streaming.ndjson) 的第 8 至 11 条为例，先创建正在输出的回复，追加两段正文，最后用完整回复收尾。

```jsonl
{"type":"ItemAdded","sessionId":"s-stream","seq":8,"item":{"type":"agentMessage","id":"m1","turnId":"turn-streaming","status":"running","text":""}}
{"type":"ItemDelta","sessionId":"s-stream","seq":9,"itemId":"m1","field":"text","delta":"Tenon "}
{"type":"ItemDelta","sessionId":"s-stream","seq":10,"itemId":"m1","field":"text","delta":"管理跨设备会话。"}
{"type":"ItemUpdated","sessionId":"s-stream","seq":11,"item":{"type":"agentMessage","id":"m1","turnId":"turn-streaming","status":"completed","text":"Tenon 管理跨设备会话。"}}
```

1. 按 `(sessionId, seq)` 去重、依序处理，同一会话内用 `item.id` 找条目。`ItemAdded.item` 首次插入，已经结束的条目也可以一次写入。
2. `ItemUpdated.item` 在原位置**整条替换**，包括正文、内容块、步骤等。没有传回的可选字段消失。`id`、`type`、`turnId` 和 `parentItemId` 保持不变。原生终稿可以修正已发的增量。上例最终只显示一条回复。
3. `ItemDelta` 只对同会话已存在的 `itemId` 有效，通常要求 `running`。委派回执的分段传输以 `receipt.partial` 为准。按 `field` 把 `delta` 原样接到末尾，保留空格、换行和 Unicode。可合批相邻的同条目、同字段增量，不能跨越更新或其他事件重排。TS 端在解码和去重后可调用 `applyItemDelta(item, event)`，返回新条目，目标不符会抛错。
4. `GetSnapshot` 返回 `Snapshot.items`（按首次插入顺序，每个 ID 一份最新值）、`entities` 和同一时点的 `cursor`。正在输出的条目也要包含已拼接的文本。`entities` 包括当前 Session、历次 Run 和 Turn 及其状态。若有用量，`usage` 存最近一次 `UsageUpdated`。`SessionUpdated.session` 整体替换原 Session，`TurnEnded.error` 折叠进对应的 `Turn.error`。每个委派在 `items` 中只有一张最新卡片，含当前状态和最新收到的回执。直接装入快照，再订阅 `seq > cursor`。例如水位 9 时，`m1.text` 已是 `"Tenon "`，从第 10 条接续。
5. `SnapshotRequired` 是流控制提示，消耗一份 Credit。应用快照前保留原 cursor。快照超过帧上限时从原 cursor 逐条补推。协商了[分页](#分页)的连接改为按窗口重取。详见[兼容规则](compatibility.md#请求与流)。

完整快照和首屏的 `lastTurnEndedSeq` 是最近一次 `TurnEnded.seq`，没有结束过的轮次时省略。客户端据此判断回复是否已读，旧 daemon 省略时沿用 `cursor`。改名和后台状态变化只推进 `cursor`。

### 分页

协商 [`snapshotPaging`](compatibility.md#v4-分页快照) 后，打开会话时用 `GetSnapshot { sessionId, limit }` 只取最近 `limit` 条（1 到 500），再用 `GetSnapshot { sessionId, limit, before }` 往前翻。见[交互样例](../fixtures/events/exchanges/snapshot-paging.ndjson)。

| `Snapshot` 字段 | 首屏 | 更早的一页 |
| --- | --- | --- |
| `items` | 最近一段连续的条目，按首次插入顺序 | `before` 之前紧邻的一段，顺序相同 |
| `before?` | 前面还有条目，原样传回取下一页。省略表示已到开头 | 相同 |
| `outsideItems?` | 这一段之前所有未结束的条目（`pending`、`running`），以及被引用的条目 | 只有被引用的条目 |
| `truncatedItems?` | 内容被截短的条目 ID | 相同 |
| `entities` | 当前 Session、最近两轮、当前 Run，以及返回的条目所属的 Turn 和 Run | 只有返回的条目所属的 Turn 和 Run |
| `usage?` | 最近一次用量 | 不带 |
| `cursor` | 从这里订阅 | 只说明读取时点，不能用来推进 cursor 或重新订阅 |

**返回内容**

- **引用齐全**：条目的 `parentItemId`、`userMessage.answersTo.itemId` 指向的条目，以及 `turnId`、`runId` 指向的实体，都在同一次结果里。引用的条目不在 `items` 里就放进 `outsideItems`，逐级补全。反过来不保证：只看到工具时，它更早结束的子条目要翻到那一页才有。`deliveredToTurnId` 这类只作记录的 ID 不补。
- **轮次**：最近两轮总在首屏里，所以进行中的一轮和上一轮的结果都看得到。`Turn.text` 固定为空串，输入看 `userMessage`。同类实体按开始顺序排列。
- **大小**：一页放不下 `limit` 条时提前截止，用 `before` 继续取，会话不为空时 `items` 至少有一条。因此条数少于 `limit` 不代表到了开头，只看有没有 `before`。
- **截短**：单独一条，或它与引用的条目合计放不下时才截短。首屏未结束的条目合计最多占半帧，超出时也截短。截短时先去掉 diff 正文并标 `truncated: true`，再把长文字只留末尾，工具仍放不下时依次省略 `content` 里 diff 以外的内容、`rawInput`、`locations` 和全部 diff，`content` 留一条 markdown 说明。审批仍放不下时省略全部 `diffs`。ID、状态和可选的决定不变。被截短的审批只能拒绝或取消，见下文合并规则第 7 条。没有单独取回全文的命令。

**客户端怎么合并**

1. `items` 组成时间线。`outsideItems` 另存，不插进时间线，其中等用户处理的条目要单独显示。查找父条目、统计待处理事项时两处都看。
2. `ItemUpdated` 的条目不在手里时，说明它在窗口之前。按 ID 存进 `outsideItems` 那一处，不能追加到时间线末尾。已结束的条目重新等待（如恢复的提问卡）也由此得知。
3. `ItemDelta` 的条目不在手里时忽略。运行中的条目首屏都已给出，之后才开始运行的先有 `ItemAdded` 或 `ItemUpdated`，所以只有陌生类型的条目会这样。截短的条目照常追加。
4. 更早的一页接在时间线前面。条目已在手里时保留手里的值，只把它从 `outsideItems` 那一处移到页里的位置。例外：手里的是截短且已结束的，而页里是完整的，就换成页里的。轮次和 Run 也以手里的为准。
5. 会话有变化时照常处理事件，不必暂停翻页，也不必理会旧页的 `cursor`。条目从不删除，新条目只会排在最后，`before` 一直有效。旧页可能比已处理的事件新，随后到的 `ItemUpdated` 会整条替换，最终一致。
6. 收到 `SnapshotRequired` 或断线后无法续传时，带 `limit` 重取首屏，丢弃原来的时间线、`outsideItems`、已翻的页和还没返回的翻页请求，再从新的 `cursor` 订阅。
7. 待处理的审批，或它 `parentItemId` 指向的工具，在 `truncatedItems` 里时，用户可能只看到命令的末尾。客户端必须标明内容不全，并禁用 `allowOnce`、`allowSession` 和 `allowAlways`，`deny` 和 `cancel` 仍可用。收到被截短条目完整的 `ItemUpdated` 后解除，两条都被截短时要都收到。`ItemDelta` 只追加内容，不能解除。等待决定的派活授权在 `truncatedItems` 里时同样只能拒绝，禁用 `DecideDelegation` 的同意，解除条件相同。

`before` 不是本会话条目时报 `InvalidCursor`。

### 增量字段与大输出

| `field` | 目标 | 初值 |
| --- | --- | --- |
| `text` | `agentMessage`、`reasoning`、`plan` 的正文 | 空字符串或已收到的前缀 |
| `output` | `tool.kind = execute` 的命令输出 | `output` |
| `task` | `subagent` 的完整任务 | 首段任务原文 |
| `result` | `subagent.result` 或 `delegation.receipt.text` | 子 agent 没有结果时从空串开始，委派从分段回执的正文前缀开始 |

普通中转例外只在协商了 `relayService` 的连接上使用。命令执行中的 `output` 增量用 `outputOmitted: true` 和空 `delta` 保留游标，结束时用同序号 `ItemUpdated` 替换成首尾预览。预览的 `outputTruncated` 只说明省略工具输出。审批材料被省略时另标 `detailsOmitted`，接入端只能拒绝或取消。原始日志不受投影影响。

通常用 `ItemUpdated` 写终稿。若重发完整条目会超过 1 MiB，按**编码后的整帧字节数**拆开原文，在最后一个 `ItemDelta` 带 `endStatus`（`completed / failed / cancelled`）直接落终态。末段可带最后一段文字，文字已发完时才允许空 `delta`。`exitCode` 只随 `output` 终态传。任务追加完成不代表子 agent 完成，成功时必须已有结果，用 `result` 收尾。终态和此前增量都要持久化，后续回放不依赖内存缓存。

委派回执过大时，按[大回执的分段规则](delegation.md#大回执)传输，末段只结束回执原文的追加。

## 时间

时间都是毫秒整数、可选，由会话所在机的 daemon 写入。远端 Run 也用会话所在机的时钟。

| 位置 | 字段 | 含义 |
| --- | --- | --- |
| `Session` | `createdAt`、`updatedAt` | 创建时间，最近一轮开始或正常记录结束的时间 |
| `Turn`、`TurnEnded` | `startedAt`、`endedAt` | 本轮起止。`TurnEnded.endedAt` 折叠进 `Turn.endedAt` |
| 全部条目 | `startedAt`、`endedAt` | 首次写入和进入终态的时间 |
| `ItemDelta` | `endedAt` | 只随 `endStatus` 出现，折叠进条目的 `endedAt` |

- 首次写入就已结束的条目（用户消息、提示、错误等）只有 `startedAt`，因为实际用时未知。审批和提问的起止时间差就是等待时长。
- 委派有新一轮时清除 `endedAt`，`startedAt` 不变。回执送达等后续更新不改 `endedAt`。
- 上次 daemon 异常退出而中断的轮次和条目没有 `endedAt`，也不推进 `updatedAt`，因为重启时间不是结束时间。
- 流式输出、改配置和交接不改 `updatedAt`。它不单独推送 `SessionUpdated`。从头回放的客户端收到 `TurnStarted`、`TurnEnded` 时，用 `turn.startedAt`、`endedAt` 推进 `Session.updatedAt`。列表和快照直接返回最新值。

## 条目字段

`SessionItem` 由 `type` 判别。共有非空 `id`、`status`、同会话的可选 `parentItemId` 和关联的 `turnId`。压缩、错误、提示、委派、交接、更换上下文、工作台卡片和收到话题交回可发生在轮次外，允许省略 `turnId`。审批和提问必须带 `parentItemId`，指向同一轮的工具。表中 `?` 表示字段可以缺省。一般状态是 `pending / running / completed / failed / cancelled`。

| 条目 | 内容 | 状态与约束 |
| --- | --- | --- |
| `userMessage` | `text`、`attachments?`、`answersTo?`、[`references?`、`referenceTitles?`、`remoteReferences?`](delegation.md#引用已有会话)、[`resourceReferences?`](v4.md#跨项目资源引用) | `completed`。初始输入和确认送达的引导各写一次。有附件或从待办开始做时 `text` 可为空。`answersTo` 表示带着[提问卡的回答](topics.md#用户消息)，气泡只显示其中的 `text` |
| `agentMessage` | `text` | 一般状态，支持流式回复 |
| `reasoning` | `text` | 一般状态，只记录 harness 提供的可展示思考 |
| `plan` | `text?`、`steps[]` | 一般状态。每步有 `text` 和 `status`。正文计划可用空步骤列表，待办变更替换整组步骤 |
| `tool` | `kind`、`title`、`rawInput`、`locations[]`、`content[]`，执行字段见下表 | 一般状态，一个调用一个条目 |
| `subagent` | `childSessionId`、`task`、`result?`、`reason?`、`agentName?`、`taskPending?`、`toolCount?`、`durationMs?` | 一般状态。成功时必须有 `result`，原文不得裁剪。`task` 为空串时只允许 `failed` 或 `completed`，且必须有 `reason` |
| `delegation` | `delegation`、`task`、`notification`、`receipt?`、`reason?` | 一般状态，细分状态在 `delegation.state`。多次回执更新同一条目 |
| `handoff` | `fromSessionId`、`sections[]`、`estimatedTokens` | `completed`。新会话首条，分段与上下文卡共用 `ContextSection` |
| `handoffTo` | `toSessionId` | `completed`。原会话每交接一次追加一条 |
| `contextRefresh` | `trigger`、`sections[]`、`estimatedTokens`、`reason?` | `completed / failed`。同一会话换了全新的原生会话，见[更换上下文](v4.md#14-用量记录和更换上下文)。也是用 `at` 或 `continueFrom` [开的话题](topics.md#开话题)的第一个条目。失败时必带 `reason`，旧的原生会话继续使用 |
| `topicProposal` | `topics[]`，每项 `id`、`title`、`message`、`toDecide`、`topicSessionId?` | `completed`。每项以有无 `topicSessionId` 区分是否已开始，见[提议话题](topics.md#提议话题) |
| `artifact` | `deviceId?`、`artifactId`、`version`、`action`、`title`、`kind`、`entry`、`fileCount`、`totalBytes` | `completed`。创建（`created`）或更新（`updated`）[全局产物](v4.md#全局产物)时记录该版本的卡片。打开时用 `version` 作为 `artifactVersion`，`kind` 为 `html` 或 `canvas` |
| `todosCreated` | `todos[]`，每项为 `TodoCard { todoId, title, deviceId?, project?, quadrant? }` | `completed`。Agent 一次新建 1 到 50 条待办，项目为 [`WorkbenchProject`](v4.md#工作台)。撤销用 `DeleteTodo` |
| `todoCompleted` | `todo: TodoCard`、`previousStatus` | `completed`。Agent 勾完成时记录原状态 `pending` 或 `inProgress`。撤销用 `UpdateTodo` 恢复原状态 |
| `noteSaved` | `noteId`、`title`、`projects: WorkbenchProject[]` | `completed`。Agent 保存笔记，撤销用 `DeleteNote` |
| `topicResult` | `topicSessionId`、`mainSessionId`、`revision`、`conclusion`、`evidence[]?`、`noEvidenceReason?`、`tasks[]?`、`openIssues[]?`（仅旧记录）、`files[]?`、`recordPath`、`deliveredToTurnId?` | `completed`。话题和主对话各一条，见[交回结论](topics.md#交回结论) |
| `questionBatch` | `questions[]`，每项 `question`、`title`、`options[]`，`results[]?` | `pending / answered / skipped`。独立于发起轮次，仅已回答时带 `results`，见[提问卡](topics.md#提问卡) |
| `compaction` | `summary?`、`beforeTokens?`、`afterTokens?` | 一般状态。只填写原生端提供的摘要和压缩前后 token 数，未知字段省略 |
| `error` | `message`、`retryable` | `failed`。可重试只描述能力，不自动重试 |
| `notice` | `text` | `completed`，用于信息提示 |
| `pluginActivity` | `pluginId`、`phase`、`message?` | `running / completed / failed / cancelled`。`phase` 为 `turnStarting` 或 `turnEnding`。按[插件进度](plugins.md#插件活动与唤醒)更新 |
| `approval` | `prompt`、`options[]`、`decision?`、`decidedBy?`、`decidedByAgent?`、`reviewingSession?`、`mcpServerName?`、`diffs[]?`、`grant?`、`answeredOn?` | `pending / answered / expired`，仅已回答时必带决策 |
| `question` | `prompt`、`options[]`、`multiSelect`、`allowFreeText`、`secret`、`answer?`、`elicitation?`、`answeredOn?` | `pending / answered / expired`，仅已回答的非密文问题带答案。MCP 表单和 URL 见 [v4](v4.md) |

[跨电脑](v4.md#跨电脑使用工作台)的 `TodoCard.deviceId` 和 `ArtifactItem.deviceId` 指向存放原件的电脑。打开和撤销都找该电脑，省略才找对话所在电脑。

### 工具与内容块

`kind` 使用 ACP 分类 `read`、`edit`、`delete`、`move`、`search`、`execute`、`think`、`fetch`、`switch_mode`、`other`。标题给人阅读。`rawInput` 保存 JSON 值，包括对象、数组、标量及 `null`，缺少原生输入时用 `null`，不要再序列化成字符串。每个位置有 `path` 和可选的 `line`（从 1 开始）。没有定位或内容时传空数组。

| 位置 | 字段 | 含义 |
| --- | --- | --- |
| `tool` 上仅 `execute` 使用 | `command`、`cwd?`、`output`、`exitCode?` | 命令、工作目录、原样累计输出、退出码。初始输出用空串，原生端没给退出码时省略 |
| `content[].type = markdown` | `text` | 格式化说明和文本结果。避免重复渲染已有的 `output` |
| `content[].type = diff` | `path`、`oldText?`、`newText?`、`hunks[]`、`additions`、`deletions`、`truncated` | 每个文件一个块。可带整文件前后文本，只有片段时省略整文件字段。没有分段信息时传空数组。增删行计数不含上下文，展示有删减时标明截断 |
| `content[].type = ref` | `uri`、`mimeType`、`title` | 引用图片、链接等资源。URI 是展示数据，客户端自行检查访问权限 |

每个 `DiffHunk` 包含 `oldStart`、`newStart`、`oldText`、`newText`。起始行从 1 计，按文件顺序排列，彼此不重叠。保留文本原有行尾。新增或删除时空的一侧用空串，文件开头零行范围归一到第 1 行。`truncated` 仅指 diff 展示内容。

### 原生子 agent

普通 Session（含 Tenon 委派会话）为 `kind: "main"`、`readOnly: false`。每个原生子 agent 建一个 `kind: "subagent"`、`readOnly: true`、`canDelegate: false` 的 Session，带 `parentSessionId` 和父卡片的 `parentItemId`。父卡片的 `childSessionId` 反向指回子会话。嵌套时取直接父会话。

父卡片可附原生子 Agent 名称、本子会话的实时工具条目数（同一调用的多次更新只算一次）和原生报告的执行毫秒数。跨机执行的 `ChildStarted` 和 `ChildEnded` 可带名称，`ChildEnded` 可带用时。没上报的字段允许省略。旧记录可在读取时补全显示信息，不改历史序号。

- 创建子会话时立即在父日志添加运行卡，后续按同一 ID 更新。还没有原文时发 `taskPending: true`，为兼容 v4 旧读端，`task` 暂传非空说明 `Original subtask text pending`。新端忽略此说明，不当作任务内容。收到原文或结束时整项更新并移除标记，终态沿用下述原文规则。
- 父日志只保存主线和子任务卡片，卡片保留能取得的完整任务和结果原文。子会话单独分配 `seq`，保存工作细节并独立使用快照、订阅和 Credit。打开卡片时按子会话 ID 读取。
- 原生子会话由 harness 驱动。无独立原生线程 ID 时，`Run.nativeSessionId` 记录承载它的原生会话，另用父工具 ID 区分子任务。daemon 必须拒绝对它单独发起 `SendTurn`、`SteerTurn`、续聊、交接等写入，建议使用 `CommandError.code = ReadOnlySession`。`CreateSession` 只创建普通会话。`Delegate` 创建带 `delegatedFrom` 链接的普通会话。
- 原生任务完成信号可能早于结果正文。写终态前，先按子线程或工具 ID 回读原生历史，补齐任务和结果原文。若仍取不到任务原文，传 `task: ""`，在 `reason` 中说明原因；任务成功且有结果原文时保持 `completed`，将原文写入 `result`。若取不到结果原文，标为 `failed`，省略 `result`，并在 `reason` 中说明原因。不能用摘要、任务标题或占位符代替原文。

### 审批和问答

先记录工具，再创建挂在工具下的请求。原生回调先到时可先写 `pending` 工具，后续按同一 ID 补全。一个工具可有多个请求，每个请求分配单独的条目 ID。在对应会话中查找待处理条目，TS 可用 `canRespondToItem(item, command)` 检查 ID、种类、状态和允许的回答。daemon 在接受答案时再次核对，原子写入 `ItemUpdated`。请求因撤回、中断、重启而失效时写 `expired`，禁止重复回答。

- `DecideApproval.approvalId` 就是审批条目 ID。`options` 为 harness 实际支持的非空、不重复决策列表。`allowOnce` 本次允许，`allowSession` 本会话允许，`allowAlways` 总是允许，`deny` 拒绝，`cancel` 取消。只展示并允许提交列表内的值。人工持久授权仅在原生端提供明确规则且用户选择后执行。无人值守时按 [v4 的审批规则](v4.md) 记录 `decidedBy: "unattended"`。[上级 agent 审批](delegation.md#agent-审批)只能允许一次，记 `decidedBy: "agent"` 和 `decidedByAgent { sessionId, reason }`。`reviewingSession` 只出现在提供 `allowOnce` 的待答审批中，判断结束立即移除。daemon 不再提供 `cancel`，只用于旧记录和旧版电脑。
- `approval.diffs` 是批准后将要做的改动，格式与工具的 `diff` 块相同，每个文件一块，无法得到时省略。新文件的 `oldText` 为空串，修改和覆盖已有文件时省略整文件字段。Codex、agy、Grok 沿用审批所带工具的 `diff`；Claude 由 Write、Edit、MultiEdit 的输入和会话工作目录里的现有文件算出，只读取该目录内的普通文件。条目超过单帧上限时与工具条目一样去掉正文，保留路径和增删行数，标 `truncated: true`。
- `approval.grant` 说明选 `decision` 后 harness 会记住什么：`rules[]` 是不再询问的操作，`directories[]` 是新增的可访问文件夹，`acceptEdits` 表示不再询问文件修改。`scope` 取 `session`（本会话）、`project`（本项目）或 `user`（该用户的全部项目），原生端没说明保存位置时省略，客户端不要猜。没有结构化规则时省略整个 `grant`，授权说明仍在 `prompt` 中。
- `answeredOn { deviceId?, name }` 记录用户在哪台设备上回答了审批或提问，由 daemon 按连接身份填写。本机 socket 记 daemon 所在电脑，局域网客户端记配对名称，绑定过所在电脑时附 `deviceId`。无人值守和上级 agent 的决定不带此字段，由谁决定仍看 `decidedBy`。
- 协商了 `questionSkipping` 的用户客户端可以用 `SkipQuestion { sessionId, questionId }` 跳过带 `canSkip: true` 的普通提问。处理后为 `status: "expired", skipped: true`，不生成选项或回答。审批、密文、MCP 表单和网址不允许跳过。
- 用户发消息时，`skipQuestions` 只列这次发送时已看到的本对话问题 ID。空数组表示不跳过，已处理的 ID 不影响消息发送。异步问题等消息送达，阻塞式提问需在原生输入入队后释放等待。其他会话和系统发来的消息不处理这些问题。
- `AnswerQuestion.questionId` 就是问题条目 ID。每个选项有唯一 `id`、`label`、`description?`。回答形如 `{"selected":["summary","links"],"text":"再附上测试命令。"}`。选项用 ID，不依赖翻译或顺序。无选项时传 `[]`，无自由文本时传 `""`，两者不可同时为空。`multiSelect: false` 最多选一项，`allowFreeText: false` 时只能选择提供的选项。允许自填时可同时选择选项和填写文字。一次原生调用问多题时逐题建条目，按原生问题键汇总后一次回传。MCP 表单整体提交，按字段名传 `mcpContent`。
- `secret: true` 时输入框遮蔽。答案只随命令交给活跃回调，日志和快照只记录 `answered`，Schema 禁止携带 `answer`。daemon 也要避免把原始命令写入幂等回执、调试日志或工具回显，尤其是 `commands.command` 和工具结果。

## 对话图片

协商 `sessionImages` 后，用户客户端用 `ReadSessionImage { sessionId, path }` 读工作目录内的图片。回复中的图片可以同时带 `replyId`（Agent 回复条目 ID）。只查本会话中排在这条回复之前、路径完全匹配的单路径读图记录。优先匹配同轮最近一次成功读图。未匹配时，工作目录内读取当前文件，工作目录外的绝对路径可跨轮查找最近一次读图。跨轮时该次读取必须成功且有唯一的内嵌图或本机原生读图凭据，不跳过失败记录去找更早的同名图片。相对路径只在工作目录内解析。原图的每一段都带上相同的 `replyId`。读图工具传 `itemId` 代替路径，内嵌结果另带 `contentIndex`。daemon 按本会话已完成的工具记录核对来源，拒绝客户端指定外部文件。原生读图可用 `ToolItem.imageVersion` 绑定读取时的文件身份。工作区已清理、文件版本缺失或已变化时，只能从同一原生会话中回读工具 ID 和路径匹配的原始图片结果。只有原图字节相同时才沿用同一个传输版本。快照和事件中内嵌的图片引用用 `tenon-image:<下标>` 代替原图数据，旧端保持原样。

首次只返回源电脑生成的缩略图。查看原图时带上同一目标、缩略图返回的 `version` 和从 0 开始的字节偏移 `offset`，版本变化需重取缩略图。返回 `SessionImageData { version, mimeType, size, offset, data }`。size 为当前表示的总字节数，data 为最多 512 KiB 的 base64 分段，原图最大 20 MiB，支持 PNG、JPEG、WebP 和 GIF。

## 附件

客户端先上传，再在 `SendTurn` 或 `SteerTurn` 的 `attachments` 中按显示顺序传 ID。每条消息最多 20 个，单个最大 20 MiB。有附件时 `text` 可以为空串。样例见 [attachments](../fixtures/events/exchanges/attachments.ndjson)。

1. 客户端生成小写 UUID 作 `attachmentId`，从 `offset: 0` 起顺序调用 `UploadAttachment`。`data` 是 base64，每段最多 512 KiB 原始字节。`size` 是整个文件的字节数。
2. `AttachmentUpload.received` 是 daemon 已保存的字节数，下一段从这里继续。重发已收到的段不会重复写入，返回当前的 `received`。断线后重发首段即可得知续传位置。跳过未收到的内容时报 `InvalidArguments`。
3. 收齐后返回 `attachment`，此时才能发送。`mimeType` 由 daemon 按内容判断。`name` 只保留文件名，不含目录。
4. `ReadAttachment` 从 `offset`（缺省 0）起返回一段，最多 512 KiB。读到 `offset + 本段字节数 = attachment.size` 为止。

`userMessage.attachments` 保存元数据，供历史显示。`Turn` 不重复记录。未知或未传完的 ID 报 `AttachmentNotFound`，整条消息不发送。上传后 7 天仍未发送的附件会在 daemon 启动时清理，已发送的一直保留。

daemon 在事件之后、用户正文之前为每个附件加一行英文（原生斜杠命令保留在最前），写明文件名和本机保存路径，不写入 `userMessage.text`。Runtime 支持 `imageInput` 时，PNG、JPEG、GIF、WebP 且不超过 3.75 MiB 的附件另作原生图片发送。客户端应在上传前把更大的图片缩小。不支持时只给路径，不拒绝发送。交接、分叉和引用回放只带文件名和路径。远程执行时 agent 经 A 读取附件和图片。

## 会话、轮次与能力

`SessionCreated.session` 是初始状态。Super Agent 主对话和话题原地换 Runtime、绑定或解绑插件、切换无人值守、配置和其他 Session 属性实际改变时，daemon 在同一事务追加 `SessionUpdated { sessionId, seq, session }`。`session.id` 必须等于 `sessionId`。客户端按序用完整实体替换旧值，省略的可选字段同时清除。交接回本机时清除 `remote`，保留历史 `Run.peerId`。无人值守仍保留 `UnattendedChanged` 通知。客户端从快照和 `SessionUpdated` 读取当前属性，不再从 Run 或 Turn 推断。

`RunStarted.run` 和 `TurnStarted.turn` 的 `status` 从 `running` 开始，分别以 `RunEnded`、`TurnEnded` 的 `status`（`completed / failed / cancelled`）和可选 `reason` 更新对应实体。只有失败轮次可附 `error.kind` 和已知的 `error.retryAt`。原生重试只记 `notice`，详见 [v4](v4.md)。`Turn.text` 保存本轮输入，供驱动执行。时间线只从 `userMessage` 渲染首条消息和引导，避免从 `TurnStarted` 重建第二份气泡。中断时先关闭未完成的条目、将待答请求标记为 `expired`，再结束轮次。[提问卡](topics.md#状态)不随轮次结束。委派随回执原位更新，交接成功后新增交接条目。

### 配置随新一轮生效

`ListRuntimesResult.runtimes[]` 的每个 Runtime 返回 `models[]` 和 `capabilities`。`discoveryStatus` 为 `discovering`（探测中）、`ready`（目录就绪）、`not-installed`（未安装）、`not-logged-in`（未登录）或 `failed`（探测失败，附单行 `discoveryError`，最多 160 字符）。缺省按 `ready` 读取。其余状态提供驱动的静态能力和空模型列表，客户端可[订阅目录更新](compatibility.md#请求与流)。`defaultModelId` 是用户不选模型时实际使用的模型，取值为 `models[]` 中的 id，读不到时省略。项目自己的配置可能另有指定，不计入。`RefreshRuntime` 单独刷新，详见 [v4](v4.md)。

模型有 `id`、`label`、`optionDescriptors[]`。描述符共享 `id` 和 `label`，`select` 给出非空 `options: [{id,label}]` 和可选的默认选项 ID `defaultValue`，`boolean` 的 `defaultValue` 是可选布尔值。模型、描述符和选项 ID 在各自列表内唯一。无法列出可选模型时提供空列表，仍可用 harness 默认设置。

`favoriteModelIds` 是用户设为常用的模型，存在 Runtime 所在电脑，没设过时省略。`SetFavoriteModels { runtimeId, modelIds }` 整体替换，返回更新后的 `Runtime`，并向订阅目录的客户端推送 `RuntimeUpdated`。它只影响选择器的排列，不限制能用哪些模型。暂时不在 `models[]` 中的 id 照样保留，由客户端忽略。

`CreateSession.config` 和 `SendTurn.config` 共用 `SessionConfig`。示例对应[命令样本](../fixtures/valid/commands.json)和 [Runtime 声明样本](../fixtures/valid/messages.json)。

```json
{
  "type": "SendTurn",
  "sessionId": "s1",
  "text": "Read README",
  "config": {
    "modelId": "demo",
    "options": { "effort": "high", "fast": false },
    "permissionMode": "approval-required",
    "planMode": true
  }
}
```

- 模型、选项和计划开关只记录显式选择，省略时沿用 harness 默认值。权限始终是具体的一档：创建和发送时没选过的，daemon 按 `defaultPermission(permissionModes)` 定为 `auto`，不支持就用 `approval-required`，再没有就用唯一的一档，并写回 `Session.config`。模型或项目用不了 `auto` 时换下一档，用户明确选的不换，返回错误。`permissionModes` 为空的 Runtime（如 Cursor）不写权限。`SendTurn` 省略配置时沿用 `Session.config`，传入时**整份替换**，`{}` 清空选择，权限回到默认档。只改一项时客户端带上其余仍要保留的字段。更换模型时不要带旧模型的选项。`options` 要求同时指定 `modelId`，键是描述符 ID，值是选项 ID 或布尔值。
- daemon 先核对目标 Runtime 和当前原生会话实际能力，再接受配置和输入。成功时在同一事务保存 `Session.config` 和 `TurnStarted.turn.config`，后者也是该轮历史值。配置变化时先写 `SessionUpdated`，再写 `TurnStarted`。失败保留旧值。`SteerTurn` 不改运行中的配置。把配置和输入放在一个命令中，可消除先改配置、后发消息之间的竞态。
- `capabilities.permissionModes` 列出支持的 `approval-required`（需要审批）、`auto-accept-edits`（自动接受编辑）、`auto`（原生自动审批）、`full-access`（完全放开）子集。`planMode` 独立于四档权限。不要用“全部允许”模拟 `auto`，也不要靠客户端记住答案模拟会话级授权。
- `sessionConfigError(runtime, config)` 检查模型、选项和值、权限列表和计划开关。档位不支持时返回 `UnsupportedCapability`，含 `runtimeId`、`capability: "permissionModes"` 和请求的 `permissionMode`。不支持开启计划模式时报告 `capability: "planMode"`。无效模型和选项返回 `CommandError`，`code` 为 `InvalidSessionConfig`。daemon 通过 `Error.error` 返回错误，不能悄悄改选。
- `reasoning` 表示能推送思考，`plan` 表示推送计划或待办，`planMode` 表示能切换计划模式，`subagents` 表示能呈现原生子 agent，`subSessions` 是一般子会话能力。`fork`、`contextCompaction`、`imageInput` 分别声明原生分叉、上下文压缩和图片输入能力。额度和 CLI 更新的能力位见 [v4](v4.md)。

### 用量

`Runtime.quota` 按账号和窗口记录额度，随目录更新。下述 token 用量按 Run 记录，二者各自独立。

`UsageUpdated` 按 `runId` 报告最新 `inputTokens`、`outputTokens`，可带 `contextUsedTokens`、`contextLimitTokens`。同一 Run 后报的计数覆盖前值，客户端不累加各帧。只有原生端提供单次增量时才由驱动在去重后累计。上下文占用是当前值，压缩后可下降，不能用累计输入输出相加推算。未知的上下文数值省略，零用量和未知值有区别。

下列可选字段取自 harness 的用量报告和流事件。

- `request` 是刚完成的一次模型请求：记录时间 `at`（Claude 取 `message_start`，其他驱动取用量上报时刻）、`model`、`inputTokens`（不含缓存）、`cacheReadTokens`、`cacheWriteTokens`、`outputTokens`。harness 只给整轮合计时用 `calls` 注明包含几次请求。子 agent 的请求带 `subagent: true`，不影响主线的占用和 `lastRequestAt`。没有 `request` 的帧只更新累计值或占用。
- 单次请求的 `durationMs` 从发出请求算到回复结束，`firstTokenMs` 算到首段思考、正文或工具参数。取不到的字段省略，多次合计不计时。仅当两者都有值且前者更大时，用 `outputTokens * 1000 / (durationMs - firstTokenMs)` 算每秒输出 token 数。
- `context[]` 按类别列出上下文占用 `{ name, tokens }`，名称沿用 harness 的原文。`costUsd` 是当前原生会话的累计费用。
- `cacheTtlSeconds` 是最近一次写入缓存的保留时长，`lastRequestAt` 是主线最近一次请求的时间。daemon 在后续帧中沿用上次的值。

逐次请求的历史用 [`ListUsageRequests`](v4.md#14-用量记录和更换上下文) 查询。

## 可回放样例

[fixtures/events/](../fixtures/events/) 顶层的 NDJSON 每行一个 `SessionEvent`，无 `StreamData` 外壳。各文件独立从 `seq = 1` 开始。可逐行 `JSON.parse` 后用 `decodeEvent` 校验，也可以包入 `StreamData.event` 测试传输层。[回放测试](../ts/test/events.test.ts) 演示了断点续传。

| 样例 | 检查点 |
| --- | --- |
| [streaming](../fixtures/events/streaming.ndjson) | 先追加思考，再分两段追加回复。更新后各保留一个条目，轮次沿用会话的模型配置 |
| [execute](../fixtures/events/execute.ndjson) | 第 6、7 条拼接含换行的输出，第 8 条补齐退出码和报告链接 |
| [edit](../fixtures/events/edit.ndjson) | README 两处不相邻修改。第一处多一行，第二处起点从 11 移到 12 |
| [plan](../fixtures/events/plan.ndjson) | 同一个 `plan1` 先运行第一步，再运行第二步，最后两步均完成 |
| [subagent-parent](../fixtures/events/subagent-parent.ndjson) 和 [subagent-child](../fixtures/events/subagent-child.ndjson) | 用 `child1` 和 `s-child` 双向核对。只有子会话包含读取文件的工具条目 |
| [agent-approval](../fixtures/events/agent-approval.ndjson) | 直接上级判断时仍可人工回答。允许一次后保留上级和理由 |
| [remote-session](../fixtures/events/remote-session.ndjson) | Run 标明执行它的电脑。两个轮次钩子各占一项，进度原位替换 |
| [approval](../fixtures/events/approval.ndjson) | 读取工具先等待，选择 `allowOnce` 后开始执行。未提供 `allowAlways` |
| [approval-edit](../fixtures/events/approval-edit.ndjson) | 修改文件前带上 `diffs` 和 `grant`，在另一台电脑上允许后记录 `answeredOn` |
| [question](../fixtures/events/question.ndjson) | 同时选择两项并补充文字。命令样本的 `questionId` 对应条目 `q1` |
| [secret](../fixtures/events/secret.ndjson) | 只允许自填的密文提问，确认回答后只保留状态 |
| [elicitation](../fixtures/events/elicitation.ndjson) · [设置和回答](../fixtures/events/exchanges/settings.ndjson) | 切换无人值守、自动审批、提交结构化表单、拒绝 URL |
| [quota-error](../fixtures/events/quota-error.ndjson) · [Runtime](../fixtures/events/exchanges/runtime.ndjson) | 原生重试、最终额度错误及恢复时间，目录刷新、窗口更新及 CLI 更新出错 |
| [临时工作区](../fixtures/events/exchanges/scratch.ndjson) · [分叉](../fixtures/events/exchanges/fork.ndjson) | 更新错误交给无项目会话，同工作区委派、交接。分叉样例以 handoff 日志为源 |
| [context-refresh](../fixtures/events/context-refresh.ndjson) · [命令](../fixtures/events/exchanges/context.ndjson) | 自动更换失败后沿用旧 Run，手动更换后换新的原生会话。设置阈值、查询用量明细和汇总 |
| [topic-main](../fixtures/events/topic-main.ndjson) 与 [topic-session](../fixtures/events/topic-session.ndjson) | 提议中的一项开始后写入话题 ID。两次交回在两边各有一条，主对话先收到再标明送达轮次 |
| [question-batch](../fixtures/events/question-batch.ndjson) · [命令](../fixtures/events/exchanges/question-batch.ndjson) | 第一次回答没有送到，卡片恢复等待后重新回答。第二张卡被普通消息跳过。命令样例含重发、两台设备同时回答和插话回答 |
| [snapshot-paging](../fixtures/events/exchanges/snapshot-paging.ndjson) | 首屏外还有等待中的审批和它的工具，翻两页到开头，最早一页有截短的输出 |
| [compaction](../fixtures/events/compaction.ndjson) | 压缩事件记录摘要，使用量从 97000 降到 2600，累计计数仍独立更新 |
| [interrupted](../fixtures/events/interrupted.ndjson) | 通知后进程退出，审批失效，工具取消，产生可重试错误并结束轮次 |
| [delegation-parent](../fixtures/events/delegation-parent.ndjson) 与 [delegation-child](../fixtures/events/delegation-child.ndjson) | 主线中一张委派卡，子会话两轮，逐轮回执 |
| [delegation-steer](../fixtures/events/delegation-steer.ndjson) | 上级仍在执行时收到回执，不另开一轮 |
| [handoff](../fixtures/events/handoff.ndjson) | 交接后原会话仍可继续使用原 Run |

[exchanges/](../fixtures/events/exchanges/) 子目录每行是一个完整的 `Message`，包含请求、响应、错误或流消息，使用 `decodeMessage`。详见[示例讲解](delegation.md#示例讲解)。

## 原生事件 → v2 条目

下表给 daemon 驱动提供映射建议。原生事件可能早到、分段或只有终稿。用原生会话、轮次、条目或内容块的组合键关联，Tenon 内核负责分配会话内唯一的条目 ID 和 `seq`。同一原生 ID 第二次出现应更新原条目。没有开始帧时在首个增量前补 `ItemAdded`，只有终稿时可以直接新增终态。审批和回答的状态由内核掌握。

| 来源 | 原生事件或回调 | 建议映射 |
| --- | --- | --- |
| Claude Agent SDK | `stream_event` 中 `content_block_delta` 的 `delta.type = text_delta`、`assistant` 的 `text` | 按消息 ID 和块索引创建 `agentMessage`，`delta.text` 追加到 `text`，完整块更新终稿。同一个 message 可能分多帧到达 |
| Claude | `stream_event` 中 `content_block_delta` 的 `delta.type = thinking_delta`、`assistant` 的 `thinking` | 独立 `reasoning`，追加 `delta.thinking`。只转发可显示内容，跳过签名和被遮蔽的块 |
| Claude | `assistant` 的 `tool_use` | 按 `block.id` 关联工具。`Read → read`，`Edit / Write → edit`，`Grep / Glob → search`，`Bash → execute`，`WebFetch → fetch`。用 `block.input` 填 `rawInput`，提取路径、命令和可用的工作目录 |
| Claude | `user` 的 `tool_result` | 按 `tool_use_id` 回到原条目。`is_error` 决定失败，普通文本和资源转 `markdown / ref`，补丁转 `diff`。命令正文进 `output`。不要生成用户气泡 |
| Claude | `TodoWrite` | 把 `input.todos` 转为同一份 `plan.steps`，`in_progress` 转 `running`。整表替换，用工具 ID 关联结果，避免再显示一份相同的工具正文 |
| Claude | `Task / Agent`、`parent_tool_use_id` | 取 `input.prompt` 全文建父卡片和只读子会话，登记工具 ID 到子会话的映射。先路由带父 ID 的帧，再处理正文、工具或审批。用最终 `tool_result` 或真实异步完成结果回填 `result`，启动回执不能当作结果 |
| Claude | `system` 的 `compact_boundary` | 写 `compaction`，取 `compact_metadata.pre_tokens / post_tokens`，能关联到真实压缩摘要时再填 `summary` |
| Claude | `canUseTool` | 按 `toolUseID` 关联工具，新建 `approval`。将当前回调确实支持的许可操作映射成选项，收到 `DecideApproval` 后回传原生决定 |
| Claude | `AskUserQuestion` | 在工具下为 `questions[]` 各建一个 `question`，保留题面、选项说明、`multiSelect` 和允许自填的规则。按原生选项还原标签，按完整题面汇总到 `updatedInput.answers` |
| Claude | `result` | 补齐未收尾的回复。已有 `assistant` 正文时不再重复 `result.result`。从 `usage.input_tokens / output_tokens` 更新用量。失败写 `error`。有排队引导且 `queued_turn_count` 仍为正时继续读取，最后一段才发 `TurnEnded` |
| Codex app-server | `item/started`、`item/agentMessage/delta`、`item/completed` 的 `agentMessage` | 用 `threadId / turnId / itemId` 关联 `agentMessage`，追加 `delta`，用完成帧的 `text` 校正终稿 |
| Codex | `reasoning`、`item/reasoning/summaryTextDelta`、`item/reasoning/textDelta` | 按 `summaryIndex / contentIndex` 分段，只选一份可展示的来源，避免摘要和正文重复。完成时按相同来源校正 `reasoning.text` |
| Codex | `commandExecution`、`item/commandExecution/outputDelta` | `tool.kind = execute`，填 `command / cwd`，分段追加 `output`。终稿优先用 `aggregatedOutput`，没有则保留累计内容。保留 `exitCode`，中断对应 `cancelled` |
| Codex | `fileChange`、`item/fileChange/patchUpdated`、`turn/diff/updated` | 按工具 ID 和文件路径将 `changes` 规范成 `edit / delete / move` 工具与多段 `diff`。`patchUpdated` 替换该调用的变更。turn diff 是整轮视图，只在缺少细分变更时按轮补一份，不能把同一补丁再算一次 |
| Codex | `mcpToolCall` | 用服务名和工具名生成标题，`arguments` 保持 JSON。按实际操作分类，不确定时 `other`。结果转 `markdown / ref / diff`，核对 `status` 和 `error` |
| Codex | `webSearch` | `tool.kind = search`，保留 `query / action`，可打开的结果用 `ref`，说明用 `markdown` |
| Codex | `turn/plan/updated`、`item/plan/delta`、`plan` | 按轮替换 `plan.steps`，将 `inProgress` 转 `running`。有独立计划正文时按原生条目 ID 追加 `text`，不要把正文作为待办项重复计数 |
| Codex | `contextCompaction` | 开始和结束更新同一个 `compaction`。只有 ID 时只记状态，不编造摘要和计数 |
| Codex | `collabAgentToolCall`、`subAgentActivity` | `spawnAgent` 按 `receiverThreadIds` 每个线程建一张父卡片，保留 `prompt`。用 `agentThreadId` 关联活动与子日志，结合 `agentsStates` 和子线程终稿取回完整结果。`wait / sendInput` 不重复建卡。仅有活动通知时先回读原生线程补全任务 |
| Codex | `item/commandExecution/requestApproval`、`item/fileChange/requestApproval` | `itemId` 定位工具，每次 RPC 独立分配审批 ID。`accept / acceptForSession / decline` 对应 `allowOnce / allowSession / deny`，原生只给 `cancel` 不给 `decline` 时用 `cancel` 作为 `deny`。只有具备明确、唯一的持久授权提议（如 `proposedExecpolicyAmendment`）时才提供 `allowAlways`。保留原生请求 ID 等待回传，不阻塞中断 |
| Codex | `item/tool/requestUserInput` | 一题一个 `question`，保留原生问题 ID 映射，`isOther` 或无选项的文本题允许自填，`isSecret` 对应 `secret`。按题目 ID 组合 `answers`，选项 ID 转回原生标签 |
| Codex | `thread/tokenUsage/updated` | `tokenUsage.total.inputTokens / outputTokens` 更新累计计数。用 `last.totalTokens` 表示近期上下文占用，`modelContextWindow` 为可选上限。不要将 `total.totalTokens` 当作当前上下文 |
| Codex | `turn/completed`、`error` | 先收尾未关闭的工具和请求。`interrupted` 转 `cancelled`，明确失败时发 `error` 和失败的 `TurnEnded`。`willRetry: true` 仍在重试时只写 `notice` |

两端的 `SteerTurn` 都要等原生送达凭据再写 `userMessage`。Claude 关联用户消息 UUID，Codex 核对同一线程、同一轮次的 `userMessage.clientId`。单独的 RPC 成功响应只能证明请求已受理。
