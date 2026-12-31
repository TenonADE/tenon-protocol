import { Ajv } from "ajv";
import schema from "../../schema/v1/canvas.schema.json" with { type: "json" };
import type { CanvasLayout } from "./generated/canvas.js";

const validate = new Ajv({ ownProperties: true }).compile<CanvasLayout>(schema);

export function decodeCanvasLayout(input: unknown): CanvasLayout {
  if (validate(input)) return input;
  const [error] = validate.errors!;
  const location = error.instancePath.replace(/^\/pages\/(\d+)/, (_, index) => `page ${Number(index) + 1}`)
    .replace(/^\//, "").replace("/", ".");
  const prefix = location ? `canvas.json ${location}` : "canvas.json";
  switch (error.keyword) {
    case "additionalProperties":
      throw new TypeError(`${prefix}: remove unknown field ${JSON.stringify(error.params.additionalProperty.slice(0, 80))}`);
    case "const": throw new TypeError(`${prefix} must be ${error.params.allowedValue}`);
    case "pattern": throw new TypeError(`${prefix} must be a relative .html or .htm file path`);
    default: throw new TypeError(`${prefix} ${error.message}`);
  }
}
