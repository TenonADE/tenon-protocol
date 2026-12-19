/*
 * Copyright (c) 2025-present Mohamed Boudra
 * Licensed under the Apache License, Version 2.0 (see ts/PASEO-LICENSE).
 * 移植自 getpaseo/paseo 的 packages/relay/src/noise/symmetric-state.ts。
 * Tenon 改动：用 Noble HKDF 实现两路和三路派生，支持 PSK 的 MixKeyAndHash。
 */
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { concatBytes } from "@noble/hashes/utils.js";
import { CipherState, NoiseProtocolError } from "./cipher-state.js";

const HASHLEN = 32;
const EMPTY = new Uint8Array();

/** Noise §5.2，HKDF 的 salt 是 chaining key，info 为空。 */
export class SymmetricState {
  readonly cipher = new CipherState();
  #ck: Uint8Array | null;
  #h: Uint8Array;

  constructor(protocolName: string) {
    const name = new TextEncoder().encode(protocolName);
    if (name.length <= HASHLEN) {
      this.#h = new Uint8Array(HASHLEN);
      this.#h.set(name);
    } else {
      this.#h = sha256(name);
    }
    this.#ck = this.#h.slice();
  }

  mixKey(input: Uint8Array): void {
    this.mix(input, false);
  }

  mixKeyAndHash(input: Uint8Array): void {
    this.mix(input, true);
  }

  private mix(input: Uint8Array, withHash: boolean): void {
    const keys = this.derive(input, withHash ? 3 : 2);
    this.#ck = keys.slice(0, HASHLEN);
    if (withHash) this.mixHash(keys.subarray(HASHLEN, 2 * HASHLEN));
    this.cipher.initializeKey(keys.subarray(-HASHLEN));
    keys.fill(0);
  }

  private derive(input: Uint8Array, count: number): Uint8Array {
    if (!this.#ck) throw new NoiseProtocolError("symmetric state closed");
    const keys = hkdf(sha256, input, this.#ck, EMPTY, count * HASHLEN);
    this.#ck.fill(0);
    return keys;
  }

  mixHash(data: Uint8Array): void {
    this.#h = sha256(concatBytes(this.#h, data));
  }

  handshakeHash(): Uint8Array {
    return this.#h.slice();
  }

  encryptAndHash(plaintext: Uint8Array): Uint8Array {
    const ciphertext = this.cipher.encryptWithAd(this.#h, plaintext);
    this.mixHash(ciphertext);
    return ciphertext;
  }

  decryptAndHash(ciphertext: Uint8Array): Uint8Array {
    const plaintext = this.cipher.decryptWithAd(this.#h, ciphertext);
    this.mixHash(ciphertext);
    return plaintext;
  }

  split(): [CipherState, CipherState] {
    const keys = this.derive(EMPTY, 2);
    const c1 = new CipherState();
    const c2 = new CipherState();
    c1.initializeKey(keys.subarray(0, HASHLEN));
    c2.initializeKey(keys.subarray(HASHLEN));
    keys.fill(0);
    this.clear();
    return [c1, c2];
  }

  clear(): void {
    this.#ck?.fill(0);
    this.#ck = null;
    this.cipher.clear();
  }
}
