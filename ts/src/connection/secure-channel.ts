import { concatBytes } from "@noble/hashes/utils.js";
import type { ClientHello, ConnectionRejectReason, HostHello, VersionRange } from "../generated/connection.js";
import { negotiateVersion, PROTOCOL_VERSIONS } from "../version.js";
import { NoiseProtocolError } from "./cipher-state.js";
import { HandshakeState } from "./handshake-state.js";
import type { TransportKeys } from "./handshake-state.js";
import { derivePairingPsk, parsePairingLink } from "./pairing.js";
import type { PairingOffer } from "./pairing.js";
import { encodePayload, readPayload } from "./payload.js";
import { decodeProtectedRecord, encodeProtectedRecord } from "./protected-records.js";

export interface BinaryTransport {
  send(bytes: Uint8Array): void;
  /** 每次回调对应一条完整的二进制消息，返回取消订阅函数。 */
  onMessage(receive: (bytes: Uint8Array) => void): () => void;
}

export type ClientPeer = ClientHello & { publicKey: Uint8Array };
export type HostPeer = HostHello & { publicKey: Uint8Array };

interface ChannelOptions {
  staticSecretKey: Uint8Array;
  name: string;
  versions?: VersionRange;
  onFrame(frame: Uint8Array): void;
  /** 通道已停止收发，调用方负责关闭底层连接。 */
  onError(error: Error): void;
}

export type ClientOptions = ChannelOptions & {
  role: "client";
  clientId: string;
  onReady(host: HostPeer): void;
} & (
  | { pairingLink: string; trustedHost?: never }
  | { pairingLink?: never; trustedHost: { publicKey: Uint8Array; deviceId?: string } }
);

export interface HostOptions extends ChannelOptions {
  role: "host";
  deviceId: string;
  isTrusted(client: ClientPeer): boolean;
  pairing?: {
    current(): PairingOffer | undefined;
    /** 同步保存信任关系，成功才返回 true。 */
    remember(client: ClientPeer): boolean;
  };
  onReady(client: ClientPeer): void;
}

export class ConnectionRejected extends Error {
  override name = "ConnectionRejected";
  readonly reason: ConnectionRejectReason;

  constructor(reason: ConnectionRejectReason) {
    super(reason);
    this.reason = reason;
  }
}

const VERSION = 1;
const IK = 0;
const IK_PSK1 = 1;
const encoder = new TextEncoder();

function prologue(prefix: Uint8Array, pairingDeviceId = ""): Uint8Array {
  return concatBytes(encoder.encode("tenon/connection"), prefix, encoder.encode(pairingDeviceId));
}

export class SecureChannel {
  readonly #transport: BinaryTransport;
  readonly #options: ClientOptions | HostOptions;
  #unsubscribe?: () => void;
  #handshake?: HandshakeState;
  #expectedDeviceId?: string;
  #keys?: TransportKeys;
  #closed = false;

  constructor(transport: BinaryTransport, options: ClientOptions | HostOptions) {
    this.#transport = transport;
    this.#options = options;
  }

  /** 在 WebSocket 已打开且双方都能接收消息时调用一次。 */
  start(): void {
    if (this.#closed || this.#unsubscribe) throw new Error("channel cannot start");
    try {
      this.#unsubscribe = this.#transport.onMessage((bytes) => this.receive(bytes));
      if (this.#options.role === "client") this.initiate(this.#options);
    } catch (error) {
      this.close();
      throw error;
    }
  }

  sendFrame(frame: Uint8Array): void {
    if (!this.#keys) throw new Error("channel not ready");
    try {
      this.#transport.send(encodeProtectedRecord(frame, this.#keys.send));
    } catch (error) {
      this.close(); // 已分配的 nonce 不可重用。
      throw error;
    }
  }

  close(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.#handshake?.clear();
    this.#keys?.send.clear();
    this.#keys?.receive.clear();
    this.#keys = undefined;
    this.#unsubscribe?.();
  }

  private receive(bytes: Uint8Array): void {
    if (this.#closed) return;
    try {
      if (this.#keys) {
        this.#options.onFrame(decodeProtectedRecord(bytes, this.#keys.receive));
      } else if (this.#options.role === "client") {
        this.finish(this.#options, bytes);
      } else {
        this.respond(this.#options, bytes);
      }
    } catch (error) {
      this.close();
      this.#options.onError(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private initiate(options: ClientOptions): void {
    const link = options.pairingLink === undefined ? undefined : parsePairingLink(options.pairingLink);
    const host = link ?? options.trustedHost!;
    this.#expectedDeviceId = host.deviceId;
    const prefix = Uint8Array.of(VERSION, link ? IK_PSK1 : IK);
    this.#handshake = new HandshakeState({
      role: "initiator",
      staticSecretKey: options.staticSecretKey,
      remoteStatic: host.publicKey,
      prologue: prologue(prefix, link?.deviceId),
      psk: link && derivePairingPsk(link.secret),
    });
    const first = this.#handshake.writeMessage(encodePayload({
      type: "ClientHello", clientId: options.clientId, name: options.name,
      versions: options.versions ?? PROTOCOL_VERSIONS,
    }));
    this.#transport.send(concatBytes(prefix, first));
  }

  private finish(options: ClientOptions, bytes: Uint8Array): void {
    const handshake = this.#handshake!;
    const reply = readPayload(handshake.readMessage(bytes));
    if (reply.type === "ConnectionReject") throw new ConnectionRejected(reply.reason);
    if (reply.type !== "HostHello") throw new NoiseProtocolError("expected HostHello");
    if (this.#expectedDeviceId !== undefined && reply.deviceId !== this.#expectedDeviceId) {
      throw new NoiseProtocolError("host identity mismatch");
    }
    const publicKey = handshake.remoteStatic();
    this.#keys = handshake.split();
    options.onReady({ ...reply, publicKey });
  }

  private respond(options: HostOptions, bytes: Uint8Array): void {
    const [version, mode] = bytes;
    if (version !== VERSION || (mode !== IK && mode !== IK_PSK1)) {
      throw new NoiseProtocolError("invalid connection prefix");
    }
    const offer = mode === IK_PSK1 ? options.pairing?.current() : undefined;
    if (mode === IK_PSK1 && !offer) throw new NoiseProtocolError("pairing unavailable");

    const handshake = new HandshakeState({
      role: "responder",
      staticSecretKey: options.staticSecretKey,
      prologue: prologue(bytes.subarray(0, 2), offer && options.deviceId),
      psk: offer?.psk,
    });
    this.#handshake = handshake;
    const hello = readPayload(handshake.readMessage(bytes.subarray(2)));
    if (hello.type !== "ClientHello") throw new NoiseProtocolError("expected ClientHello");
    const client = { ...hello, publicKey: handshake.remoteStatic() };

    let reason: ConnectionRejectReason | undefined;
    if (!offer && options.isTrusted(client) !== true) reason = "unknown_client";
    else if (negotiateVersion(options.versions ?? PROTOCOL_VERSIONS, hello.versions) === null) reason = "version";
    else if (offer) {
      reason = offer.consume();
      if (!reason && options.pairing!.remember(client) !== true) reason = "unknown_client";
    }
    if (reason) {
      this.#transport.send(handshake.writeMessage(encodePayload({ type: "ConnectionReject", reason })));
      throw new ConnectionRejected(reason);
    }

    const second = handshake.writeMessage(encodePayload({
      type: "HostHello", deviceId: options.deviceId, name: options.name,
    }));
    this.#keys = handshake.split();
    this.#transport.send(second);
    options.onReady(client);
  }
}
