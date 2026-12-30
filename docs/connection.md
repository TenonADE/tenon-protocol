# 局域网连接 v1

`@tenonade/protocol/connection` 在 WebSocket 二进制消息上建立双向加密通道。通道内继续用 [业务 v4 的 Hello、Welcome、Reject](compatibility.md#握手) 和原有业务消息。本机 Unix socket 保持原样。

## 身份与发现

daemon 和每个客户端安装各自生成并长期保存一对 X25519 密钥。调用 `generateKeyPair()` 得到 32 字节的 `secretKey` 和 `publicKey`，可用 `publicKeyOf(secretKey)` 恢复公钥。密钥存放和信任库由调用端管理。ID、名称只用于关联和展示。

mDNS 服务类型为 `_tenon._tcp`。TXT 必含 UTF-8 的 `v=1`、`id`（设备 ID）、`name`、`pk`（主机公钥）。每个 `key=value` 最多 255 字节，未知项忽略。`parseMdnsTxt` 接收字符串或字节值，返回 `deviceId`、`name` 和 `advertisedPublicKey`。**发现记录不可信**，只用来寻找地址。重连必须用本地信任库中的公钥，不能从 TXT 新建或更新信任。

## 主动配对

跨网分享支持把 `tenon://pair?` 前缀替换为 `https://app.tenon.fans/pair#`，后面的参数原样保留，必须含中继。两种形式使用同一份一次性邀请。只接受这个确切的 HTTPS 来源和路径。网页启动时立即读取并清除片段，用户确认后才握手，链接预览不消耗邀请。LAN 专用邀请继续使用原格式。

主机用户发起一次 `new PairingOffer({ deviceId, publicKey, addresses })`，把 `offer.link` 通过可信途径传给客户端或展示为二维码。格式如下。

```text
tenon://pair?v=1&id=<deviceId>&pk=<publicKey>&secret=<secret>&addr=<host:port>&addr=<host:port>
```

主机开启 [relay](#经-relay-连接) 时，末尾再加两个参数：

```text
&relay=<wss://host[:port]>&route=<routeId>
```

- 查询参数按 UTF-8 表单规则转义。只允许上面七种参数。`relay` 和 `route` 一起出现或一起省略，各一个。`addr` 可以有多个，没有 `relay` 时至少一个，有 `relay` 时可以没有。其他参数各一个。不接受片段。地址可以是 DNS 名、IPv4 或方括号括起的 IPv6，端口为十进制 1–65535。`relay` 不带路径、查询、凭据和末尾斜杠，`ws://` 只接受 `localhost`、`127.0.0.1` 和 `[::1]`，供本机测试。`route` 是 `rt-` 加 52 个小写 base32 字符。见[完整样本](../fixtures/connection/tenon-v1.json)。
- `pk` 和 `secret` 使用无填充、规范的 base64url，分别解码为 32 字节公钥和 16 字节高熵随机秘密。PSK 为 HKDF-SHA256 的 32 字节输出，IKM 为原始秘密，salt 为空，info 为 UTF-8 的 `tenon/pair/v1`。无需人工比对短码。
- 所有入站连接共享同一份邀请。主机以签发时间为准，满 300 秒失效。首包认证成功且协议版本相交后，同步占用一次，再保存客户端公钥。失败的认证不会占用机会。保存失败或响应丢失时不回滚占用。

## 经 relay 连接

官方与自建使用同一套 [relay 协议](../../relay/docs/protocol.md)。每个目标 daemon 独立登记自己的实例，客户端和发起连接的 daemon 分别保存各目标的路由。本机 socket 不经过中继。

- 客户端把 `relay` 和 `route` 与主机公钥一起保存，用 `new WebSocket(relay + "/client", ["tenon-relay.v1", route])` 连接。打开后照常发送首包，完成握手才算连上。
- `route` 不是秘密，但知道它的人可以占用连接名额，不要写进日志。只凭它通不过握手。
- 手机、平板、桌面端和其他电脑的 daemon 先拨已知地址，再经目标实例的 `/signal` 协商 WebRTC。只有直连与打洞都不通时才使用 `/client` 中转业务。档位随 `Welcome.relayTier` 传递。
- relay 不转发 WebSocket ping，已接通的连接上要用[心跳](compatibility.md#心跳)判断对方是否还在。

## WebRTC 直连

首配和重连都能经信令交换加密的 `OpenDirectChannel { offer }`、`DirectChannelAnswer { answer }`。已配对的用户客户端与旧版电脑在业务连接上协商 [`directChannel`](compatibility.md#v4-webrtc-直连) 后，也可发起同样的升级。见[交互样例](../fixtures/events/exchanges/direct-channel.ndjson)。

1. 客户端创建 PeerConnection 和一个 DataChannel。DataChannel 保持默认的可靠、有序，标签不限，daemon 只用收到的第一个。
2. 收集候选地址，最多等 3 秒，再把完整的 SDP 作为 `offer` 一次发出。不逐条交换候选地址。
3. daemon 同样最多收集 3 秒，返回完整的 `answer`。客户端把它设为远端描述。
4. DataChannel 打开后，客户端立即用[重连](#两条握手消息)方式重新做一次 Noise 握手，再发 `Hello`。它是一条独立的新连接，信任、撤销、心跳、能力协商和业务消息与 WebSocket 相同。按 cursor 重新订阅后再关闭原来的连接。

**STUN**：双方都用 relay 提供的 STUN，端口固定为 3478。地址有两个来源：relay 主机名，以及 relay 告诉 daemon 的公网 IPv4，即 [`HostRoutes`](#更新主机地址) 的 `relay.stunAddress`。电脑开着代理的 Fake-IP 时，主机名会解析成 `198.18.0.0/15` 里的假地址，只有后者可用。

- daemon 有 `stunAddress` 时用它，没有时用主机名。主机名解析成 Fake-IP 且没有 `stunAddress` 时不用 STUN。
- 客户端同时用主机名和 `stunAddress`，没有 `stunAddress` 时只用主机名。保留主机名是为了只有 IPv6 的移动网络。
- 配对链接不带 `stunAddress`，客户端连上后从 `HostRoutes` 得到。
- 主机没开 relay 时只用本机候选地址。不使用 TURN。

**限制**

- 每个客户端同时只有一条在建的协商，再次发起会取代前一条，不论从哪条连接发起。
- daemon 收到 `offer` 后 30 秒内 DataChannel 没打开就释放。发起协商的连接断开、请求被取消时也释放。
- DataChannel 打开后，原连接断开不影响它。10 秒内没完成握手和 `Hello` 则断开。
- 撤销配对、关闭 daemon 时全部断开。

| 错误码 | 含义 |
| --- | --- |
| `PeerUnsupported` | 没有协商 `directChannel` |
| `InvalidDirectOffer` | `offer` 不是可用的 SDP |
| `DirectChannelClosed` | 收集候选地址期间被新的协商取代 |
| `DirectChannelUnavailable` | 这台电脑加载不了 WebRTC 库，或 daemon 正在关闭 |

出错或没打通时继续用 relay。`offer` 和 `answer` 含有双方的内网和公网地址，会让对方看到，只能发给已配对的设备，不要写进日志。

### DataChannel 分片

加密通道的一条消息（握手消息或[受保护的记录](#受保护的帧)）最大约 1 MiB，超出很多 WebRTC 实现的单条上限。发送时切成多条二进制 DataChannel 消息，每条不超过 16 KiB：

```text
标记（1 字节） || 数据（1 到 16,383 字节）
```

- 标记 `0x00` 表示后面还有，`0x01` 表示这是最后一片。除最后一片外，数据必须正好 16,383 字节。
- 可靠、有序的 DataChannel 保证顺序，分片不带序号。一条消息的分片发完才能发下一条，不能交错。
- 拼好的长度不能超过一条受保护记录的上限 1,050,112 字节，最多 65 片。
- 收到文本消息、空片、未知标记、不满的中间片或超长内容时，立即关闭。
- 发送前检查 `bufferedAmount`，积压时暂停，不能把整条或多条消息一次塞进缓冲。daemon 的上限是 256 KiB，降到 64 KiB 后继续。

TS 用 `splitRecord` 和 `RecordAssembler`，Dart 从 `connection.dart` 导入同名实现，两端共用[对拍样本](../fixtures/connection/fragments.json)。分片在 Noise 加密之外，不改变连接格式的版本。

## 官方辅助直连

只有主机的本机管理连接能用 `GetDirectAssist` 和 `SetDirectAssist`。初始关闭，独立于局域网和自建 relay。开启后，仅当已配对用户客户端同时协商 `directAssist`、`directChannel` 和 `hostRoutes` 时，`HostRoutes.assist` 才包含该配对专用的 `routeId` 与可选的 `stunAddress`。它不进入邀请、其他设备路由、日志或委派。关闭时撤回路由并断开该方式的连接。离线设备需从已有途径同步。旧客户端无需升级即可继续使用原途径。

信令服务固定为 `wss://relay.tenon.fans`。两端使用 `tenon-assist.v1` 与配对路由协商，在独立 WebSocket 上只交换四条二进制消息。前两条为已配对 Noise IK 首包及回复，后两条为加密的 `Request(OpenDirectChannel)` 和 `Response(DirectChannelAnswer)`，随后关闭。此通道不接受配对、业务 Hello 或其他请求。两端用 STUN 获取候选地址，不使用 TURN。新 DataChannel 必须再次通过相同配对身份的 IK 验证，之后才走常规业务协议。信令失败不影响既有路径。

## 更新主机地址

电脑换网络、改端口或后来才开 relay 时，配对链接里的地址会失效。已配对的客户端（包括其他电脑的 daemon）协商 [`hostRoutes`](compatibility.md#v4-主机地址) 后，daemon 在 `Welcome` 之后立即发送一次 `HostRoutes { addresses, tailscaleAddress?, assist? { routeId, stunAddress? }, relay? { url, routeId, stunAddress? } }`，内容变化时再发，首次和变化用同一条消息。`addresses`、`url`、`routeId` 的格式和含义与配对链接的 `addr`、`relay`、`route` 相同。

- `addresses` 是主机当前的全部地址，局域网监听关闭时为空。不含 `198.18.0.0/15`，那是代理软件的虚拟网卡，其他设备连不上。没开 relay 时省略 `relay`。`stunAddress` 是 relay 的公网 IPv4，供 [STUN](#webrtc-直连) 使用，relay 没有提供时省略。网卡地址的变化最迟约 30 秒后发出。
- 客户端用收到的内容整体替换已保存的地址和 relay，不累积。没有 `relay` 时删掉已保存的 relay，`relay` 里没有 `stunAddress` 时删掉已保存的 `stunAddress`。
- 当前连接使用的直连地址不在列表里时保留它，例如经过端口转发。
- `addresses` 为空且没有 `relay` 或 `assist` 时，保留之前的直连地址和自建中继。手机始终撤回已被移除的辅助直连路由和 Tailscale 标记。
- 可选的 `tailscaleAddress` 是主机从本机 Tailscale 状态识别的 `host:port`，必须同时出现在 `addresses` 中。缺省或不匹配时忽略这个标记，原有地址仍可直连。客户端可以单独拨这个地址做已配对身份的握手，不与其它地址竞速，不替换业务连接。网段、已安装应用和探测成功都不代表外网一定可达。
- 主机身份只认配对时固定的公钥。新地址和新 relay 只是拨号的候选，用该公钥完成握手后才算连上这台电脑。
- 修改端口、关闭局域网或更换 relay 会断开经原途径的连接。daemon 在断开前先发出新内容，不保证送达。客户端要立即保存，不要等到重连。
- `routeId` 不写进日志。

### 其他电脑的 daemon

A 的 daemon 连接 B 时，按上面的规则接收并保存 B 的地址和 relay，不依赖桌面端是否在运行。只由 B 发给 A，A 不向 B 发送自己的地址。

- `HostRoutes` 解码时只检查结构。A 保存前去掉重复地址，再按 `RegisterPeerTarget` 检查一遍，不合格就保留原来的内容，不断开连接。
- 只更新地址和 relay，不改变出站开关、`pairedClientId` 和 B 的授权，也不断开正在用的连接。
- 桌面端也会收到 B 的 `HostRoutes`，并可以重新提交 `RegisterPeerTarget`。两者都来自 B，后到的整体替换先到的。

## 关联 daemon

跨机委派复用上述连接格式。desktop 和 A daemon 各自保管 X25519 静态私钥。配对并完成加密业务握手后，客户端从 A 的 `GetPeerIdentity` 取得公开身份，通过自己与 B 的已配对连接调用 `BindDelegationPeer`。B 从连接取用户身份，将 `daemonPublicKey` 绑定到该记录，返回 `PeerBinding`。客户端再向 A 提交 `RegisterPeerTarget`，登记 B 已核验的公钥、设备信息、连接地址、relay 及 `pairedClientId`，见[登记地址和 relay](#登记地址和-relay)。CLI 的 `PairPeer.link` 在本机完成相同流程，邀请保密规则相同。完成关联即授权，A 默认启用出站，B 默认给 A 完全档，可按来源调低或关闭。B 不能借此反向连接 A。发出邀请时应说明访问范围，包括可通过 B 上的 Super Agent 间接使用 B 能连接的电脑。

`peerId` 直接用 daemon 的 32 字节固定公钥（规范无填充 base64url），用于寻址、连接池和授权。设备名、主机名、地址、mDNS 均不能替代公钥。每份客户端配对只关联一个有效 daemon 身份。换钥须明确重新绑定，撤销配对同步撤销关联授权并断开相关连接。用户和 daemon 的公钥及用途分开。

A 主动以自己的主机密钥通过普通 IK 证明身份，复用一条到 B 的出站连接，可关闭入站监听。B 按认证公钥与信任库区分用户和 daemon，禁止从 Hello 自报角色、MCP 上下文或请求体推断授权。握手和[能力协商](compatibility.md#v4-跨机能力)完成前禁止业务调用。B 通过原连接返回状态与回执。详见[双端开关与授权](peers.md)。

### 登记地址和 relay

`RegisterPeerTarget { peerId, deviceId, name, addresses, relay? { url, routeId }, pairedClientId }` 的 `addresses` 和 `relay` 与 `HostRoutes`、配对链接的格式和含义相同。样例见[交互样例](../fixtures/events/exchanges/peer-relay.ndjson)。

- 有 `relay` 时 `addresses` 可以为空。两者都没有，或任一地址、relay 格式不对时，拒绝整条命令。
- 每次登记整体替换已保存的地址和 relay，省略 `relay` 表示 B 没开 relay。内容没有变化时保留正在用的连接。
- 发送方先确认本机 daemon 支持 [`peerRelay`](compatibility.md#v4-其他电脑的-relay)。
- `PairPeer` 从链接取地址和 relay，按同样的规则登记，配对本身也可以走 relay。

## 两条握手消息

遵循 [Noise 规范 rev 34](https://noiseprotocol.org/noise.html)，套件为 `Noise_IKpsk1_25519_ChaChaPoly_SHA256`（配对）或 `Noise_IK_25519_ChaChaPoly_SHA256`（重连）。每条 Noise 握手消息不超过 65,535 字节，独占一条二进制 WebSocket 消息。

第一条前置两字节 `01 01`（配对）或 `01 00`（重连）。prologue 依次拼接 UTF-8 的 `tenon/connection`、这两字节和仅配对时的 UTF-8 设备 ID。第二条无前缀。预消息为主机静态公钥。加密载荷是 UTF-8 JSON，定义在 [connection.schema.json](../schema/v1/connection.schema.json)。

| 方向 | Noise token | 载荷 |
| --- | --- | --- |
| 客户端 → 主机 | `e, es, s, ss`，配对时追加 `psk` | `ClientHello` 含 `clientId`、`name`、`versions` |
| 主机 → 客户端 | `e, ee, se` | `HostHello` 含 `deviceId`、`name`，或 `ConnectionReject` 含 `reason` |

普通 IK 首包认证后，主机先按客户端静态公钥查询信任。两种握手都检查版本交集，最终版本仍由上层协商。客户端验证第二条消息和预期设备 ID 后才保存主机 ID、公钥。拒绝时双方停止，`ConnectionRejected.reason` 给出原因。

| 原因 | 含义 |
| --- | --- |
| `unknown_client` | 客户端公钥未受信或主机拒绝登记 |
| `pairing_expired` | 邀请已过期 |
| `pairing_used` | 邀请已被占用 |
| `version` | 双方的协议版本范围无交集 |

过期或已用邀请仍由主机持有时才能认证并回复对应原因。邀请已撤回、密钥或秘密错误、未知格式或认证失败时直接断开，不发送明文错误，不降级。

## 受保护的帧

一帧是单条协议消息的 UTF-8 字节，无换行分隔符，最多 1 MiB。每帧独占一条二进制 WebSocket 消息。沿用 [Paseo 的记录格式](https://github.com/getpaseo/paseo/blob/4a804306a04afe383eaf65efd27ede24ae298a87/packages/relay/src/protected-records.ts)，仅使用二进制类型。

1. 原始数据每 16 KiB 切片，末片可短，空帧也发一片。每片明文依次为 `kind=0x01`、一字节标志（首片 `0x01`，末片 `0x02`，单片 `0x03`，中间片 `0x00`）、整帧数据长度（u32 大端）和该片数据。
2. Noise Split 后每方向独立从 nonce 0 开始，每片递增一次，AD 为空。各片按顺序拼接 `密文长度（u16 大端） || 密文（含 16 字节标签）`。每片额外 24 字节，最大线上记录为 1,050,112 字节。
3. 接收方逐片认证，核对首末标志、长度与边界后交付整帧。任一处出错立即关闭，不交付部分内容。

## 安全边界

防止局域网旁观者读取正文、冒充已固定公钥的主机或篡改、重放、调换传输记录。首条 IK 消息可以重放，不能用它执行命令或判断对端在线，必须等待加密的上层握手。不隐藏地址、mDNS 信息、消息大小与时序，不防拒绝服务、终端失陷或配对链接泄露、替换。持有有效链接的人可以抢先配对。不要记录链接、秘密、PSK 和私钥。

[接入示例](../README.md#局域网直连) · [跨端对拍向量](../fixtures/connection/README.md) · [Paseo 原许可](../ts/PASEO-LICENSE)

## 新版 Relay 的首配与打洞

域名默认 relay.tenon.fans，自建可填裸域名，默认 WSS、443。用户主动开启后，二维码和链接沿用原有邀请字段，不带完整中继密钥。桌面端和手机首次配对时并行准备已知地址和目标中继的 `/signal`，一次只在一条途径握手。仅限局域网的邀请只在私网直连入口可用。沿用 tenon-relay.v1 和 routeId，主机控制登记通过 X-Tenon-Relay-Service: 1 声明支持分档。控制消息类型由 relay.schema.json 生成。

短协商独立于数据中转。首次配对可在 `/signal` 完成一次设备握手后直接断开，不等打洞。信令不可用时可回退到 `/client`。需要打洞时再交换一次加密的 `OpenDirectChannel` 请求和应答。已消费邀请后，DataChannel 和 `/client` 一律用已配对身份及同一主机公钥重新验证，不能二次消费邀请。已配对的设备重连时同时拨已知地址和中继，先完成认证的先用，打洞在后台继续，成功后换过去。旧版辅助通道继续只接受已配对设备原有握手。
