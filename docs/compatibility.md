# v2 兼容规则

业务协议 v2 **直接替换 v1**。项目尚未发布，不读取或转换 v1 会话事件和快照，不提供兼容层。只协商版本 2，v1 客户端需要同步升级。保留 `schema/v1/` 物理目录，避免改动连接 Schema 的相对引用、生成入口和包内路径。目录名不参与版本协商，连接格式继续使用 v1。

客户端和 daemon 可以独立升级。一个版本内，旧读端能继续处理它认识的内容，新读端也要接受旧写端产生的数据。

## 握手

本机 Unix socket 直接从 `Hello` 开始。局域网先按[连接层 v1](connection.md)认证身份，`ClientHello.versions` 复用相同的协议版本区间，交集为空时返回 `ConnectionReject` 且 `reason` 为 `version`。认证成功后仍在加密通道内完成以下握手。

1. 客户端在 `Hello.versions` 里给出支持的闭区间 `{ min, max }`。版本号必须是正的安全整数，且 `min <= max`。当前实现支持 `[2, 2]`。
2. daemon 的下界和客户端的下界取较大值，上界取较小值。若下界大于上界，返回带本方区间和原因的 `Reject`，停止本次连接。交集非空就把交集上界写进 `Welcome.version`，同时返回 daemon 的完整区间。
3. 客户端用自己发送的区间和返回的区间重新计算，验证所选版本。双方确认前不发业务消息。区间非法或选择不一致时终止握手。单条 `Welcome` 的解码只能核对 daemon 自己声明的范围。

例如客户端支持 1 到 3，daemon 支持 2 到 5，双方使用 3。若 daemon 只支持 4 到 5，握手被拒绝。区间只在端点处相交也能连接。

## 演进与解码

- 配对链接、mDNS TXT 的 `v` 和握手前缀的版本标记描述连接格式，独立于上层协议版本。改变握手、密钥派生或记录布局需要新的连接格式版本。连接载荷复用 Schema 和 Ajv 校验，忽略新增字段。未知握手标签、拒绝原因、错误方向和无效格式都终止连接，不能跳过认证或回退到明文。
- v2 的现有必填字段是基线。后续新增字段都可选，缺省时维持原行为。保留旧字段的读取能力，不把可选改为必填，不收窄取值范围，不改变既有字段含义。破坏兼容的改动需要新的协议版本。
- 对象联合用 `oneOf`，各分支在 `definitions` 中命名并提供 `title`，以必填的 `type.const` 区分。同一联合内标签唯一，旧标签不能改作他用。标量的固定取值用 `enum`。
- 未声明的字段在各层都忽略。遇到陌生的非空字符串标签或枚举值时，跳过最近一层列表中的对应项，保留其他项和顺序。若没有列表可隔离这一项，丢弃整条消息。错型、缺失、空标签或已知分支缺少必填值都属于格式错误。
- **会话事件是例外**。不认识事件名，或遇到使整条事件无法解读的新条目类型、枚举值时，读端生成 `{ type: "unknown-event", originalType, sessionId, seq }`，保留外层事件名和序号，丢弃未识别的载荷。仍须校验会话和序号，已知事件的格式错误必须拒绝。发送方使用真实事件名。快照的 `items` 列表跳过未知条目，保留水位。工具的 `rawInput` 是原始 JSON，内部字段和标签原样保留。
- 新功能需要对方理解才有意义时，发送前检查 Runtime 的能力位。缺失的新能力按不支持处理。没有所需能力的 Runtime 返回 `Error.error` 中的 `UnsupportedCapability`，指明 `runtimeId` 和 `capability`。当 `capability = permissionModes` 时还必须带请求的 `permissionMode`，禁止模拟或降级。详见[配置规则](events.md#配置随新一轮生效)。

## 请求与流

`Request.requestId` 关联一次请求及其 `Response` 或 `Error`。`Cancel` 取消在途请求。`CancelTurn` 作用于具体的会话轮次。命令和成功结果的配对由请求方按 `requestId` 核对。

| 命令 | `Response.result.type` |
| --- | --- |
| ListProjects / ListRuntimes / ListSessions | ListProjectsResult / ListRuntimesResult / ListSessionsResult |
| CreateSession / SendTurn | Session / Turn |
| SteerTurn / CancelTurn / DecideApproval / AnswerQuestion / Handoff / Unsubscribe | Ok |
| Subscribe / GetSnapshot / Delegate | Subscribed / Snapshot / Receipt |

- 每个会话独立分配从 1 开始、严格递增的安全整数 `seq`。事件由 `(sessionId, seq)` 唯一标识。消费端按会话去重，按顺序处理后保存 cursor。占位事件同样推进该会话的 cursor。
- `Subscribe.cursor` 必填，0 表示从头读取，其他值表示已处理到该序号。只发送大于它的事件。返回的 `Subscribed.streamId` 标识本次流。
- 每条流初始额度为 0。`Credit.credit` 增加可发送的 `StreamData` 条数，每条携带一个事件并消耗一个额度。无额度时暂停数据发送。控制消息不占额度。`Unsubscribe` 指定流，`StreamEnd` 标记结束。
- `SnapshotRequired` 是占用一份 Credit 的 `StreamData`，随后结束旧流。其 `seq` 仅提示当前水位，不能据此推进已消费的 cursor。调用 `GetSnapshot`，应用完成后用快照的 `cursor` 重新订阅。若快照超过 1 MiB，按原 cursor 继续回放日志。提示发出后 `GetSnapshot` 返回 `FrameTooLarge` 时同样保留原 cursor。
- v2 快照保存每个条目的当前值 `items`、实体 `entities`、可选的最近用量及各委派最新状态，均截至同一 `cursor`。删除 `Snapshot.events`。条目新增、整条替换、流式追加及子会话隔离见[回放与快照](events.md#回放与快照)。

## 委派

`Delegate` 从 `sessionId` 发往 `targetSessionId`，以发起会话和 `delegationId` 作为幂等键。重发同一委派返回已有 `Receipt`，不重复执行。回执和 `DelegationStateChanged` 共用委派的状态和递增 `revision`。状态更新按 revision 去重，事件游标仍按会话 seq 推进。

正常路径从 `queued` 经 `accepted` 到 `running`。需要补充输入时进入 `awaiting_input`，收到输入后回到 `running`。运行或等待输入时可以交付报告，进入 `reported`，确认后进入 `completed`。执行期间还可能失败或被取消。`completed`、`failed` 和 `cancelled` 是终态。

结果暂时无法确定时进入 `unknown`，核对权威回执后再恢复对应状态，不自动重跑。`canTransitionDelegation` 只检查相邻状态。幂等、revision 比较、回执核对和事件持久化由 daemon 负责。
