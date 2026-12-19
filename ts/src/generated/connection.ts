// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export type ConnectionPayload = ClientHello | HostHello | ConnectionReject;
export type ConnectionRejectReason = "unknown_client" | "pairing_expired" | "pairing_used" | "version";

export interface ClientHello {
  type: "ClientHello";
  clientId: string;
  name: string;
  versions: VersionRange;
}
export interface VersionRange {
  min: number;
  max: number;
}
export interface HostHello {
  type: "HostHello";
  deviceId: string;
  name: string;
}
export interface ConnectionReject {
  type: "ConnectionReject";
  reason: ConnectionRejectReason;
}
