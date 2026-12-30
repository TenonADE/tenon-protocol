export { windowsPipe } from "./windows-pipe.js";
export { CipherState, NoiseProtocolError, NOISE_MAX_MESSAGE_BYTES, NOISE_TAG_BYTES } from "./cipher-state.js";
export { SymmetricState } from "./symmetric-state.js";
export { HandshakeState, generateKeyPair, publicKeyOf } from "./handshake-state.js";
export type { HandshakeOptions, TransportKeys } from "./handshake-state.js";
export {
  encodeProtectedRecord,
  decodeProtectedRecord,
  protectedRecordByteLength,
  MAX_FRAME_BYTES,
  MAX_CHUNK_DATA_BYTES,
} from "./protected-records.js";
export { MAX_FRAGMENT_BYTES, RecordAssembler, splitRecord } from "./fragments.js";
export {
  DEFAULT_RELAY_URL, normalizeRelayUrl, MDNS_SERVICE_TYPE, PairingOffer, checkRelayUrl, derivePairingPsk, encodePairingLink, parsePairingLink, parseMdnsTxt,
} from "./pairing.js";
export type { PairingLink, PairingRelay } from "./pairing.js";
export { sharePairingLink } from "./pairing.js";
export { parseRelayCredential, relayBackup } from "./relay-credential.js";
export { decodeConnectionPayload } from "./payload.js";
export type {
  ClientHello, HostHello, ConnectionPayload, ConnectionReject, ConnectionRejectReason,
} from "../generated/connection.js";
export { ConnectionRejected, SecureChannel } from "./secure-channel.js";
export type { BinaryTransport, ClientOptions, ClientPeer, HostOptions, HostPeer } from "./secure-channel.js";

/** 桌面主进程和 daemon 共用随 daemon 安装的原生 WebRTC 拨号器。 */
export type DirectTransport = import("./secure-channel.js").BinaryTransport & {
  readonly readyState: number;
  closed: Promise<number>;
  terminate(): void;
};
export type DialDirect = (
  relay: import("./pairing.js").PairingRelay & { stunAddress?: string },
  identity: { staticSecretKey: Uint8Array; clientId: string; name: string },
  target: { pairingLink: string } | { trustedHost: { publicKey: Uint8Array; deviceId?: string } },
  paired: (host: import("./secure-channel.js").HostPeer) => void,
  signal: AbortSignal,
) => Promise<DirectTransport | undefined>;
