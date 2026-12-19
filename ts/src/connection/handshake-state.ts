import { x25519 } from "@noble/curves/ed25519.js";
import { concatBytes } from "@noble/hashes/utils.js";
import { NOISE_MAX_MESSAGE_BYTES, NOISE_TAG_BYTES, NoiseProtocolError } from "./cipher-state.js";
import type { CipherState } from "./cipher-state.js";
import { SymmetricState } from "./symmetric-state.js";

const DH_BYTES = 32;
const STATIC_END = DH_BYTES * 2 + NOISE_TAG_BYTES;

export interface TransportKeys {
  send: CipherState;
  receive: CipherState;
}

export type HandshakeOptions = {
  staticSecretKey: Uint8Array;
  prologue?: Uint8Array;
  /** IKpsk1 使用 32 字节 PSK，省略时为 IK。 */
  psk?: Uint8Array;
  /** 仅用于固定向量。实际连接必须每次生成全新的临时密钥。 */
  ephemeralSecretKey?: Uint8Array;
} & ({ role: "initiator"; remoteStatic: Uint8Array } | { role: "responder" });

export function generateKeyPair(): { secretKey: Uint8Array; publicKey: Uint8Array } {
  return x25519.keygen();
}

export function publicKeyOf(secretKey: Uint8Array): Uint8Array {
  return x25519.getPublicKey(secretKey);
}

/** Noise IK / IKpsk1。预消息为响应方静态公钥，双方各写一条消息。 */
export class HandshakeState {
  readonly #initiator: boolean;
  readonly #symmetric: SymmetricState;
  readonly #static: Uint8Array;
  readonly #ephemeral: Uint8Array;
  readonly #psk?: Uint8Array;
  #remoteStatic?: Uint8Array;
  #remoteEphemeral?: Uint8Array;
  #step: 0 | 1 | 2 | "closed" = 0;

  constructor(options: HandshakeOptions) {
    this.#initiator = options.role === "initiator";
    this.#static = new Uint8Array(options.staticSecretKey);
    this.#ephemeral = options.ephemeralSecretKey
      ? new Uint8Array(options.ephemeralSecretKey)
      : x25519.utils.randomSecretKey();
    if (options.role === "initiator") this.#remoteStatic = new Uint8Array(options.remoteStatic);
    if (options.psk) this.#psk = new Uint8Array(options.psk);
    for (const key of [this.#static, this.#ephemeral, this.#remoteStatic, this.#psk]) {
      if (key && key.length !== DH_BYTES) throw new NoiseProtocolError("invalid key length");
    }

    this.#symmetric = new SymmetricState(this.#psk
      ? "Noise_IKpsk1_25519_ChaChaPoly_SHA256"
      : "Noise_IK_25519_ChaChaPoly_SHA256");
    this.#symmetric.mixHash(options.prologue ?? new Uint8Array());
    this.#symmetric.mixHash(this.#remoteStatic ?? publicKeyOf(this.#static));
  }

  remoteStatic(): Uint8Array {
    if (!this.#remoteStatic || !(this.#step === 2 || (!this.#initiator && this.#step === 1))) {
      throw new NoiseProtocolError("peer not authenticated");
    }
    return this.#remoteStatic.slice();
  }

  handshakeHash(): Uint8Array {
    return this.#symmetric.handshakeHash();
  }

  private mixEphemeral(key: Uint8Array): void {
    this.#symmetric.mixHash(key);
    if (this.#psk) this.#symmetric.mixKey(key); // §9.2 中的两次 e 都要执行。
  }

  private dh(secret: Uint8Array, remote: Uint8Array): void {
    let shared: Uint8Array;
    try {
      shared = x25519.getSharedSecret(secret, remote);
    } catch {
      throw new NoiseProtocolError("invalid X25519 public key");
    }
    this.#symmetric.mixKey(shared);
    shared.fill(0);
  }

  writeMessage(payload: Uint8Array): Uint8Array {
    if (this.#step !== (this.#initiator ? 0 : 1)) throw new NoiseProtocolError("unexpected write");
    const overhead = (this.#initiator ? STATIC_END : DH_BYTES) + NOISE_TAG_BYTES;
    if (payload.length + overhead > NOISE_MAX_MESSAGE_BYTES) throw new NoiseProtocolError("message too large");
    try {
      const e = publicKeyOf(this.#ephemeral);
      this.mixEphemeral(e);
      if (this.#initiator) {
        // -> e, es, s, ss [, psk]
        this.dh(this.#ephemeral, this.#remoteStatic!);
        const encryptedStatic = this.#symmetric.encryptAndHash(publicKeyOf(this.#static));
        this.dh(this.#static, this.#remoteStatic!);
        if (this.#psk) this.#symmetric.mixKeyAndHash(this.#psk);
        this.#step = 1;
        return concatBytes(e, encryptedStatic, this.#symmetric.encryptAndHash(payload));
      }
      // <- e, ee, se
      this.dh(this.#ephemeral, this.#remoteEphemeral!);
      this.dh(this.#ephemeral, this.#remoteStatic!);
      this.#step = 2;
      return concatBytes(e, this.#symmetric.encryptAndHash(payload));
    } catch (error) {
      this.clear();
      throw error;
    }
  }

  readMessage(message: Uint8Array): Uint8Array {
    if (this.#step !== (this.#initiator ? 1 : 0)) throw new NoiseProtocolError("unexpected read");
    try {
      const offset = this.#initiator ? DH_BYTES : STATIC_END;
      if (message.length < offset + NOISE_TAG_BYTES || message.length > NOISE_MAX_MESSAGE_BYTES) {
        throw new NoiseProtocolError("invalid handshake length");
      }
      const re = new Uint8Array(message.subarray(0, DH_BYTES));
      this.mixEphemeral(re);
      if (this.#initiator) {
        this.dh(this.#ephemeral, re); // ee
        this.dh(this.#static, re); // se
      } else {
        this.#remoteEphemeral = re;
        this.dh(this.#static, re); // es
        this.#remoteStatic = this.#symmetric.decryptAndHash(message.subarray(DH_BYTES, STATIC_END));
        this.dh(this.#static, this.#remoteStatic); // ss
        if (this.#psk) this.#symmetric.mixKeyAndHash(this.#psk);
      }
      const payload = this.#symmetric.decryptAndHash(message.subarray(offset));
      this.#step = this.#initiator ? 2 : 1;
      return payload;
    } catch (error) {
      this.clear();
      throw error;
    }
  }

  split(): TransportKeys {
    if (this.#step !== 2) throw new NoiseProtocolError("handshake not ready to split");
    const [first, second] = this.#symmetric.split();
    this.clear();
    return this.#initiator ? { send: first, receive: second } : { send: second, receive: first };
  }

  clear(): void {
    this.#step = "closed";
    this.#static.fill(0);
    this.#ephemeral.fill(0);
    this.#psk?.fill(0);
    this.#symmetric.clear();
  }
}
