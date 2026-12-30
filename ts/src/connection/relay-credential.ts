import type { RelayKeyBackup, SetRelay } from "../generated/protocol.js";
import { checkRelayUrl, normalizeRelayUrl } from "./pairing.js";

/** 直接粘贴的接入凭据，不是可访问的网页。备份和一次性领取码不可互换。 */
export function relayBackup({ url, accessToken }: RelayKeyBackup): string {
  return "tenon-relay:backup:" + normalizeRelayUrl(url) + "#" + accessToken;
}

export function parseRelayCredential(input: string): SetRelay {
  const match = /^tenon-relay:(backup|claim):([^#\s]+)#([A-Za-z0-9_-]{32})$/.exec(input.trim());
  if (!match) throw new TypeError("invalid relay credential");
  const [, kind, url, value] = match;
  checkRelayUrl(url!);
  return {
    type: "SetRelay", enabled: true, url: normalizeRelayUrl(url!),
    ...(kind === "claim" ? { claimCode: value } : { accessToken: value, full: true }),
  };
}
