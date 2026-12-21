import { Ajv } from "ajv";
import rpc from "../../schema/v1/plugin-rpc.schema.json" with { type: "json" };
import { schemas } from "./schemas.js";
import type { PluginRpcMessage, PluginRpcRequest } from "./generated/plugin-rpc.js";

export type * from "./generated/plugin-rpc.js";

const ajv = new Ajv({ schemas, ownProperties: true });
const validate = ajv.compile<PluginRpcMessage>(rpc);

export function decodePluginRpc(input: unknown): PluginRpcMessage {
  if (!validate(input)) throw new TypeError(ajv.errorsText(validate.errors));
  if ("method" in input && input.method === "approval.review") {
    const { sessionId, rootSessionId, approval, tool } = input.params;
    if (sessionId === rootSessionId || (tool && (tool.id !== approval.parentItemId || tool.turnId !== approval.turnId))) {
      throw new TypeError("Invalid approval review target");
    }
  }
  return input;
}

// JSON-RPC 的成功回复不带方法名。调用方按 id 找回仍在途的请求，撤销后丢弃迟到回复。
export function checkPluginRpcResult(request: PluginRpcRequest, result: unknown) {
  let expected: string;
  switch (request.method) {
    case "workspace.prepare": expected = "plugin-rpc.schema.json#/definitions/WorkspacePrepareResult"; break;
    case "workspace.resolve": expected = "plugin-rpc.schema.json#/definitions/WorkspaceResolveResult"; break;
    case "peer.request": case "host.peerRequest": expected = "plugin-rpc.schema.json#/definitions/PeerRequestResult"; break;
    case "approval.review": expected = "plugin-rpc.schema.json#/definitions/ApprovalReviewResult"; break;
    case "view.get": expected = "plugin-rpc.schema.json#/definitions/ViewGetResult"; break;
    case "tool.call": expected = "plugins.schema.json#/definitions/PluginToolResult"; break;
    case "action.invoke": expected = "plugins.schema.json#/definitions/PluginActionResult"; break;
    case "host.request":
      switch (request.params.command.type) {
        case "Subscribe": expected = "transport.schema.json#/definitions/StreamData"; break;
        case "GetSnapshot": expected = "commands.schema.json#/definitions/Snapshot"; break;
        case "GetDelegationTree": expected = "commands.schema.json#/definitions/DelegationTree"; break;
      }
      break;
    default:
      if (result !== null) throw new TypeError("Expected null result for " + request.method);
      return;
  }
  if (!ajv.getSchema(expected)!(result)) throw new TypeError("Unexpected result for " + request.method);
}
