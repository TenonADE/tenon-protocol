/*
 * Copyright (c) 2025-present Mohamed Boudra
 * Licensed under the Apache License, Version 2.0 (see ts/PASEO-LICENSE).
 * 移植自 getpaseo/paseo 的 packages/relay/src/noise/cipher-state.ts。
 * Tenon 改动：校验密钥与计数器，清除后禁止继续收发。
 */
import { chacha20poly1305 } from "@noble/ciphers/chacha.js";

export const NOISE_TAG_BYTES = 16;
export const NOISE_MAX_MESSAGE_BYTES = 65535;
const MAX_NONCE = (1n << 64n) - 1n;

export class NoiseProtocolError extends Error {
  override name = "NoiseProtocolError";
}

/** Noise §5.1，ChaChaPoly 的 nonce 为 4 个零字节和 64 位小端计数器。 */
export class CipherState {
  #key: Uint8Array | null = null;
  #n = 0n;

  initializeKey(key: Uint8Array | null, nonce = 0n): void {
    if (key && key.length !== 32) throw new NoiseProtocolError("invalid cipher key");
    if (nonce < 0n || nonce > MAX_NONCE) throw new NoiseProtocolError("invalid nonce");
    this.#key?.fill(0);
    this.#key = key && new Uint8Array(key);
    this.#n = nonce;
  }

  hasKey(): boolean {
    return this.#key !== null;
  }

  nonce(): bigint {
    return this.#n;
  }

  encryptWithAd(ad: Uint8Array, plaintext: Uint8Array): Uint8Array {
    const cipher = this.cipher(ad);
    if (!cipher) return plaintext;
    this.#n++;
    return cipher.encrypt(plaintext);
  }

  decryptWithAd(ad: Uint8Array, ciphertext: Uint8Array): Uint8Array {
    const cipher = this.cipher(ad);
    if (!cipher) return ciphertext;
    try {
      const plaintext = cipher.decrypt(ciphertext);
      this.#n++; // 只有认证成功才推进接收计数器。
      return plaintext;
    } catch {
      throw new NoiseProtocolError("authentication failed");
    }
  }

  private cipher(ad: Uint8Array) {
    if (this.#n === MAX_NONCE) throw new NoiseProtocolError("nonce exhausted");
    if (this.#key === null) return null;
    const nonce = new Uint8Array(12);
    new DataView(nonce.buffer).setBigUint64(4, this.#n, true);
    return chacha20poly1305(this.#key, nonce, ad);
  }

  clear(): void {
    this.initializeKey(null, MAX_NONCE);
  }
}
