# 连接层测试向量

`cacophony.json` 从 [Cacophony 的公开向量文件](https://raw.githubusercontent.com/haskell-cryptography/cacophony/8ee9d41e34a1a596cfa3ab12aa4069ff87dc1247/vectors/cacophony.txt) 的 `vectors` 数组中只取 `Noise_IK_25519_ChaChaPoly_SHA256` 和 `Noise_IKpsk1_25519_ChaChaPoly_SHA256` 两项。保留原字段和十六进制值。原项目按 [Unlicense](https://github.com/haskell-cryptography/cacophony/blob/8ee9d41e34a1a596cfa3ab12aa4069ff87dc1247/LICENSE) 发布，随附[许可原文](cacophony.LICENSE)。

## Tenon v1

[`tenon-v1.json`](tenon-v1.json) 是本项目生成的跨端样本，按仓库的 [Apache-2.0](../../LICENSE) 许可发布。所有密钥和秘密均为公开测试数据，只能用于对拍。

1. `*Hex` 为原始字节的小写十六进制。用 `secretHex`、主机 ID、公钥和有序地址生成 `link`，按[连接规范](../../docs/connection.md)派生 `pskHex`。
2. 两个 `handshakes` 用相同的静态密钥和各自的临时私钥。按 UTF-8 直接编码 `clientPayload` 和 `hostPayload` 字符串，保留字段顺序和空白。核对 prologue、两条消息和握手哈希。`firstWireHex` 已包含两字节前缀。
3. Split 后，分别用两个方向的 nonce 0 保护 `hello` 和 `welcome` 的 UTF-8 字节。核对完整记录 `helloWireHex` 与 `welcomeWireHex`。
4. `relay` 是同一份邀请加上 relay 后的链接。`link` 同时带地址，`relayOnlyLink` 没有地址，`invalidUrls` 是两端都必须拒绝的 relay 地址。
5. `fragmented` 紧接普通 IK 的 Hello，由客户端发送。原帧长 16,385 字节，从 0 开始第 i 字节为 `i & 255`，两片依次用 nonce 1 和 2。`ciphertextLengths` 不含各自的两字节长度前缀，`wireBase64url` 为含前缀的完整记录。

## DataChannel 分片

[`fragments.json`](fragments.json) 同为本项目生成。`records` 的原文第 i 字节为 `i & 255`，`flags` 是各片的标记，`fragmentLengths` 含一字节标记，`wireSha256` 是全部分片按顺序拼接后的 SHA-256。`invalid` 里最后一片必须被拒绝，之前的片都应接受；没写 `flag` 的是空消息，其余字节全为 0，`repeat` 表示重复次数。格式见[连接规范](../../docs/connection.md#datachannel-分片)。
