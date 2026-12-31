# tenon-protocol

Tenon 的跨端消息以 JSON Schema Draft-07 为准。[业务协议 v4](docs/v4.md) 沿用会话事件 v2 的条目模型和局域网连接格式 v1。TypeScript 和 Dart 类型都由它生成。

本机通信在 Windows 上使用 `@tenonade/protocol/connection` 导出的 `windowsPipe`。调用方传入已解析的绝对数据目录，同一目录大小写不同也指向同一条管道。访问权限由服务端的 Windows ACL 限制。

## 目录

| 路径 | 内容 |
| --- | --- |
| `schema/v1/` | 保留原目录名。`transport` 定义消息外层，`items` 和 `events` 定义 v2 会话内容，`connection` 定义 Noise 握手载荷 |
| `tools/generate.mjs` | 分别从业务、连接、Relay、反馈、画布、插件清单和插件 RPC 入口解析引用，生成或检查 TypeScript 类型，并调用 `tools/generate-dart.mjs` 生成 Dart 类型 |
| `ts/src/generated/` | 随仓库提交的生成类型 |
| `ts/src/index.ts` | `@tenonade/protocol` 的入口，导出类型、Ajv 解码器、版本和委派函数 |
| `ts/src/connection/index.ts` | `@tenonade/protocol/connection` 的入口，提供配对、发现格式、握手及安全通道 |
| `ts/src/feedback.ts` | `@tenonade/protocol/feedback` 导出反馈提交类型、附件上限和 `decodeFeedbackSubmission`。HTTP 层先按 `FEEDBACK_MAX_BODY_BYTES` 限制原始字节数，再把解析后的 JSON 交给解码器。反馈提交不参与业务版本协商 |
| `dart/` | 手机端用的 Dart 包 `tenon_protocol`，含生成类型、解码、版本协商和客户端一侧的加密连接 |
| `fixtures/`、`ts/test/` | 合法、非法、未知变体样本及 Vitest 测试 |
| [docs/plugins.md](docs/plugins.md) | 插件命令、会话绑定和活动条目，独立入口 `@tenonade/protocol/plugin-manifest` 与 `@tenonade/protocol/plugin-rpc` |
| [docs/plugin-panels.md](docs/plugin-panels.md) | 写一个面板插件：示例、清单、消息、网页接口和测试，网页类型在 `@tenonade/protocol/panel` |
| [docs/v4.md](docs/v4.md) | 会话授权、Runtime、工作区、任务管理、多电脑、自动命名、输入建议、输入框命令、文件查找、全局和单对话正文搜索 |
| [docs/events.md](docs/events.md) | 条目、快照、模型和权限配置、原生事件映射及可回放的 [NDJSON 样例](fixtures/events/) |
| [docs/delegation.md](docs/delegation.md) | 委派树、回执、agent 审批、取消、交接、注入量和 MCP 工具映射 |
| [docs/topics.md](docs/topics.md) | Super Agent 的独立工作目录，话题的打开、提议、提问卡和交回 |
| [docs/compatibility.md](docs/compatibility.md) | 版本协商、消息演进、请求响应与事件续传 |
| [docs/connection.md](docs/connection.md) | 身份、配对链接、mDNS、线上字节格式、拒绝原因与安全边界 |
| [docs/peers.md](docs/peers.md) | 单向配对授权、跨机委派、工作区和回执补推 |

## 开发

使用 Node 24 和 pnpm，在验证机的 protocol 根目录执行。

```sh
pnpm install
pnpm gen        # 修改 Schema 后更新类型，提交时带上生成文件
pnpm gen:check  # 在内存中重新生成并逐字节比较，不改工作树
pnpm test       # 运行 Vitest
pnpm build      # tsc 类型检查并输出 ESM、.d.ts 及运行时 Schema 到 ts/dist/
```

改动 Schema、`fixtures/` 或 `dart/` 后，还要检查 Dart 包：

```sh
cd dart
dart pub get
dart analyze
dart test       # 与 TypeScript 共用 fixtures/
```

三个 Noble 包与 Paseo 一致，固定为 2.4.0。TypeScript 7.1.2 检查 `@noble/curves` 的条件类型 `P_F` 时会报 TS2344。[pnpm 补丁](patches/@noble__curves@2.4.0.patch) 只调整这一行声明的类型推断，保留完整类型检查。升级时复核能否移除。

## 接入 daemon 和 desktop

将 protocol 与消费仓库并排检出。先构建 protocol，再在消费仓库的 `dependencies` 中声明 `"@tenonade/protocol": "link:../protocol/ts"` 并执行 `pnpm install`。包内已包含运行时校验所需的 Schema。

```ts
import { decodeMessage, negotiateVersion, PROTOCOL_VERSIONS } from "@tenonade/protocol";
import type { Welcome, Reject } from "@tenonade/protocol";

function handshake(json: string): Welcome | Reject {
  const hello = decodeMessage(JSON.parse(json));
  if (hello?.type !== "Hello") throw new TypeError("Expected Hello");
  const version = negotiateVersion(PROTOCOL_VERSIONS, hello.versions);
  return version === null
    ? { type: "Reject", versions: PROTOCOL_VERSIONS, reason: "no-common-version" }
    : { type: "Welcome", versions: PROTOCOL_VERSIONS, version };
}
```

`decodeMessage`、`decodeCommand`、`decodeEntity`、`decodeItem` 和 `decodeEvent` 接受解析后的 JSON 值。返回 `undefined` 表示应跳过该消息。结构损坏会抛出 `TypeError`，握手区间矛盾会抛出 `RangeError`。未知事件返回保留原序号的 `unknown-event`。

## 接入手机端

在 `pubspec.yaml` 中用路径引用 `tenon_protocol: {path: ../protocol/dart}`。`tenon_protocol.dart` 提供类型、`decodeMessage`、`negotiateVersion`、`applyItemDelta` 和 `isValidQuestionAnswer`，`connection.dart` 提供配对链接解析、握手和加密帧。

```dart
import 'package:tenon_protocol/connection.dart';
import 'package:tenon_protocol/tenon_protocol.dart';

// 配对用 ClientHandshake.pair，之后用保存的 deviceId 和 publicKey 调用 ClientHandshake.reconnect。
final handshake = ClientHandshake.pair(PairingLink.parse(link), hello: clientHello, secretKey: secretKey);
socket.add(handshake.firstMessage);
final (host, session) = handshake.finish(firstReply);

// 握手后每条二进制 WebSocket 消息是一帧加密的 JSON。
void send(Message message) => socket.add(session.seal(utf8.encode(jsonEncode(message.toJson()))));
Message? receive(Uint8List bytes) => decodeMessage(jsonDecode(utf8.decode(session.open(bytes))));

// 先发 Hello，收到 Welcome 后才能发 Request。收到 Reject 表示没有共同版本。
send(Hello(versions: protocolVersions, features: features));
```

- `decodeMessage` 返回 `null` 表示跳过该消息，结构损坏时抛出 `FormatException`。它只检查结构和类型，取值范围和跨字段约束由 daemon 检查。
- `finish` 或 `open` 抛出异常后必须关闭连接，不能重试同一个握手或会话。被拒绝时 `finish` 抛出 `ConnectionRejected`。
- `PairingLink.relay` 是主机的 relay 地址和 `routeId`，主机没开 relay 时为 `null`。有 relay 时 `addresses` 可能为空。
- 配对后主机的地址和 relay 由 `HostRoutes` 更新，保存规则见[更新主机地址](docs/connection.md#更新主机地址)。
- 经 relay 连上后可用 `OpenDirectChannel` 协商 WebRTC 直连。DataChannel 上的每条消息先用 `splitRecord` 切片，收到后交给 `RecordAssembler` 拼回，见 [WebRTC 直连](docs/connection.md#webrtc-直连)。
- Dart 包只实现客户端一侧，不签发邀请，也不解析 mDNS。

## 读取画布

[画布清单](docs/v4.md#画布清单)使用 `CanvasLayout` 和 `CanvasPage`。将 `canvas.json` 解析成 JSON 值后，TypeScript 调用 `decodeCanvasLayout(value)`，Dart 调用 `CanvasLayout.fromJson(value)`。两端都检查字段、类型和范围，遇到未知字段或不合规的值分别抛出 `TypeError`、`FormatException`。跨页约束和文件存在性由 daemon 生成快照时检查。

## 会话事件 v2

1. 用 `ListRuntimes` 和 `subscribe: true` 读取当前目录并订阅 `RuntimeUpdated`。目标 Runtime 的 `discoveryStatus` 为 `ready` 后，可用 `sessionConfigError` 核对模型、选项和能力。创建会话时可传 `CreateSession.config`，后续用 `SendTurn.config` 在轮次边界整体替换。
2. 按会话和 `seq` 顺序消费。`ItemAdded` 插入条目，`ItemUpdated` 在原位替换，`ItemDelta` 通过 `applyItemDelta` 追加原文。审批和问题也是条目，用 `canRespondToItem` 核对回答。原生子 agent 的工作细节存放在单独的只读子会话。
3. 从 `Snapshot.items` 和 `entities` 恢复当前状态，用 `Snapshot.cursor` 继续订阅。每条 `StreamData` 消耗一份 Credit。详见[会话事件](docs/events.md)和[兼容规则](docs/compatibility.md)。

## 局域网直连

daemon 和 desktop 主进程使用独立子路径。渲染层继续只导入根入口。双方各自保存一次生成的 X25519 私钥。以下示例省略密钥存储、信任库与 WebSocket 实现。

```ts
import { PairingOffer, publicKeyOf, SecureChannel } from "@tenonade/protocol/connection";

// daemon 在用户发起配对时创建并展示 offer.link。所有连接取同一个当前邀请。
let offer: PairingOffer | undefined;
function beginPairing(addresses: string[]) {
  offer = new PairingOffer({ deviceId, publicKey: publicKeyOf(hostSecretKey), addresses });
  return offer.link;
}

const server = new SecureChannel(hostTransport, {
  role: "host", staticSecretKey: hostSecretKey, deviceId, name: hostName,
  isTrusted: ({ clientId, publicKey }) => matchesSavedKey(clientId, publicKey),
  pairing: {
    current: () => offer,
    remember: ({ clientId, publicKey }) => saveClientKey(clientId, publicKey), // 同步成功返回 true
  },
  onReady: awaitHello, onFrame: receiveProtocolFrame, onError: closeHostSocket,
});
server.start();

// desktop 首次传 pairingLink，重连改传 trustedHost: { deviceId, publicKey }。
const client = new SecureChannel(clientTransport, {
  role: "client", staticSecretKey: clientSecretKey, clientId, name: clientName,
  pairingLink,
  onReady(host) {
    saveHostKey(host.deviceId, host.publicKey);
    client.sendFrame(helloBytes);
  },
  onFrame: forwardToRenderer, onError: closeClientSocket,
});
client.start();
```

适配器的 `send(bytes)` 按序发送单条二进制消息，`onMessage(receive)` 注册整条消息的接收回调并返回取消订阅函数。WebSocket 打开后调用 `start()`，关闭时调用通道的 `close()`。握手成功后用 `sendFrame(bytes)` 和 `onFrame(bytes)` 收发完整协议帧。接收失败走 `onError`，同步启动或发送失败会抛错，均需关闭底层连接。握手超时和 WebSocket 消息大小限制由适配器处理。
