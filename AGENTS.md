# tenon-protocol

本仓库是 Tenon 跨端协议的唯一来源，daemon 和 desktop 通过 `link:../protocol/ts` 引用 `@tenonade/protocol`。

## 目录

- `schema/v1/`：JSON Schema Draft-07 协议定义。`v1` 是固定目录名，不代表业务协议版本。
- `tools/generate.mjs`：分别生成或检查业务协议、连接、插件清单和插件 RPC 的 TypeScript 类型，并通过 `generate-dart.mjs` 生成 Dart 类型。
- `ts/`：TypeScript 包，含 Ajv 解码器、版本协商、委派、连接实现和 `ts/test/` 下的测试。
- `dart/`：手机端用的 Dart 包 `tenon_protocol`，含解码、版本协商、客户端加密连接和 `dart/test/` 下的测试。
- `ts/src/generated/` 下的 `protocol.ts`、`connection.ts`、`plugin-manifest.ts` 和 `plugin-rpc.ts` 以及 `dart/lib/src/generated/protocol.dart` 随仓库提交；它们和构建输出 `ts/dist/` 都不能手改。
- `fixtures/`：合法、非法和未知变体的 JSON 样本、事件回放用的 NDJSON 和连接测试向量。
- `docs/`：业务契约、兼容规则、会话事件、委派、话题和连接规范。
- `patches/`：pnpm 为 `@noble/curves` 应用的 TypeScript 类型声明补丁。

## 修改协议

- 按 `docs/compatibility.md` 演进：同一版本内新增字段须可选，缺省时保持原行为。破坏兼容时升版，修改 `ts/src/version.ts` 的 `PROTOCOL_VERSIONS`，同步更新版本协商测试。连接格式独立版本化。
- 按改动手动更新 `fixtures/` 中受影响的消息样本、事件回放和对应的 `ts/test/` 测试；`pnpm gen` 不生成样本。
- 修改 Schema 后，在仓库根目录依次执行：
  1. `pnpm gen`：重新生成类型，将变动的生成文件与 Schema 一起提交。
  2. `pnpm gen:check`：逐字节比对生成结果，不写文件。
  3. `pnpm test`：运行 Vitest。
  4. `pnpm build`：用 `tsc` 检查类型并输出到 `ts/dist/`。
  5. `cd dart && dart pub get && dart analyze && dart test`：检查 Dart 包，它与 TypeScript 共用 `fixtures/`。
- 先构建本包，再同步适配受影响的 daemon 和 desktop。

本仓库属于 Tenon，跨仓库规则和决策见上级目录的 `../AGENTS.md` 和 `../docs/decisions.md`。
