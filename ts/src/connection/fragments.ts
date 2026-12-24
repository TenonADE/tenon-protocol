import { NoiseProtocolError } from "./cipher-state.js";
import { MAX_FRAME_BYTES, protectedRecordByteLength } from "./protected-records.js";

/** 各家 WebRTC 实现都能收下的 DataChannel 消息长度，含一字节标记。 */
export const MAX_FRAGMENT_BYTES = 16 * 1024;
const DATA_BYTES = MAX_FRAGMENT_BYTES - 1;
const MAX_RECORD_BYTES = protectedRecordByteLength(MAX_FRAME_BYTES);
const MORE = 0;
const LAST = 1;

/** 把一条加密通道消息切成 DataChannel 消息，逐片取用，不预先复制整条。 */
export function* splitRecord(record: Uint8Array): Generator<Uint8Array, void> {
  for (let start = 0; start < record.length; start += DATA_BYTES) {
    const data = record.subarray(start, start + DATA_BYTES);
    const fragment = new Uint8Array(1 + data.length);
    fragment[0] = start + DATA_BYTES < record.length ? MORE : LAST;
    fragment.set(data, 1);
    yield fragment;
  }
}

/** 按到达顺序拼回。抛错后必须关闭 DataChannel，不能再用。 */
export class RecordAssembler {
  #parts: Uint8Array[] = [];
  #length = 0;

  /** 收齐时返回整条消息。 */
  add(fragment: Uint8Array): Uint8Array | undefined {
    const [flag] = fragment;
    // 除末片外都必须是满的，否则对方可以用大量碎片占用内存。
    if ((flag !== MORE && flag !== LAST) || fragment.length < 2 || fragment.length > MAX_FRAGMENT_BYTES ||
        (flag === MORE && fragment.length !== MAX_FRAGMENT_BYTES)) {
      throw new NoiseProtocolError("invalid fragment");
    }
    this.#length += fragment.length - 1;
    if (this.#length > MAX_RECORD_BYTES) throw new NoiseProtocolError("record too long");
    this.#parts.push(fragment.subarray(1));
    if (flag === MORE) return;
    const record = new Uint8Array(this.#length);
    let offset = 0;
    for (const part of this.#parts) {
      record.set(part, offset);
      offset += part.length;
    }
    this.#parts = [];
    this.#length = 0;
    return record;
  }
}
