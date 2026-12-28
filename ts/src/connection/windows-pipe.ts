import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

/** 传入规范化的绝对路径。散列只用来区分数据目录，访问权限由管道的 DACL 控制。 */
export function windowsPipe(home: string) {
  const key = sha256(new TextEncoder().encode(home.toLowerCase()));
  return "\\\\.\\pipe\\tenon-" + bytesToHex(key);
}
