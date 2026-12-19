import schema from "../../../schema/v1/connection.schema.json" with { type: "json" };
import { decoder } from "../decode.js";
import type { ConnectionPayload } from "../generated/connection.js";
import { checkRange } from "../version.js";

const read = decoder<ConnectionPayload>(schema);

export function decodeConnectionPayload(input: unknown): ConnectionPayload {
  const message = read(input);
  if (!message) throw new TypeError("unknown connection payload");
  if (message.type === "ClientHello") checkRange(message.versions);
  return message;
}

export function encodePayload(message: ConnectionPayload): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(decodeConnectionPayload(message)));
}

export function readPayload(bytes: Uint8Array): ConnectionPayload {
  const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  return decodeConnectionPayload(JSON.parse(json));
}
