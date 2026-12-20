import type { VersionRange } from "./generated/protocol.js";

export const PROTOCOL_VERSIONS = { min: 2, max: 2 } as const;

export function checkRange({ min, max }: VersionRange): void {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 1 || min > max) {
    throw new RangeError("Invalid protocol version range");
  }
}

export function negotiateVersion(local: VersionRange, remote: VersionRange): number | null {
  checkRange(local);
  checkRange(remote);
  const highest = Math.min(local.max, remote.max);
  return highest >= Math.max(local.min, remote.min) ? highest : null;
}
