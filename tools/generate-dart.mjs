import { readFile } from "node:fs/promises";

const root = new URL("../schema/v1/", import.meta.url);
const files = ["transport", "connection", "commands", "entities", "events", "items", "capabilities", "peers", "plugins", "plugin-manifest", "remote-run", "feedback", "canvas"];
const documents = new Map(await Promise.all(files.map(async (name) =>
  [`${name}.schema.json`, JSON.parse(await readFile(new URL(`${name}.schema.json`, root), "utf8"))])));

const RESERVED = new Set(["class", "continue", "default", "enum", "false", "in", "is", "new", "null", "switch", "this", "true", "with"]);
const pascal = (text) => text.replace(/(?:^|[^A-Za-z0-9]+)([A-Za-z0-9])/g, (_, letter) => letter.toUpperCase());
function identifier(text) {
  const name = pascal(text).replace(/^[A-Z]/, (letter) => letter.toLowerCase());
  return RESERVED.has(name) ? `${name}_` : name;
}
const quote = (text) => `'${text.replace(/[\\'$]/g, "\\$&")}'`;
const comment = (text, indent = "") => text ? `${indent}/// ${text}\n` : "";

/** 从 transport、connection、feedback 和 canvas 出发，把用到的定义生成到同一个 Dart 库，sealed class 要求子类同库。 */
export function generateDart() {
  /** 名字 → 生成好的声明。先占位再生成，支持递归引用。 */
  const declarations = new Map();
  /** 对象定义 → 它所属的联合。 */
  const unions = new Map();

  function resolve(ref, file) {
    const [target, name] = ref.split("#/definitions/");
    const document = documents.get(target || file);
    const schema = name ? document.definitions[name] : document;
    return { schema, file: target || file, name: name ?? schema.title };
  }

  function declare(name, schema, emit) {
    const existing = declarations.get(name);
    if (existing) {
      if (existing.schema !== schema) throw new Error(`Dart 类型重名：${name}`);
      return;
    }
    const entry = { schema, code: "" };
    declarations.set(name, entry);
    entry.code = emit();
  }

  /** 返回 Dart 类型、解析函数，以及把变量转回 JSON 的表达式（省略表示原样写出）。 */
  function typeOf(schema, file, name) {
    if (schema.$ref) {
      const target = resolve(schema.$ref, file);
      return typeOf(target.schema, target.file, target.name);
    }
    const alternatives = schema.anyOf && !schema.type ? schema.anyOf : undefined;
    if (alternatives?.length === 2 && alternatives[1].type === "null") {
      const { type, parse, encode } = typeOf(alternatives[0], file, name);
      return { type: `Nullable<${type}>`, parse: `nullable(${parse})`, encode: (value) =>
        encode ? `switch (${value}.value) { final v? => ${encode("v")}, _ => null }` : `${value}.value` };
    }
    // 没有标签的联合只有字符串、数字、布尔和任意 JSON，按原值保留。
    if (alternatives) return { type: "Object?", parse: "asJson" };
    if (schema.oneOf) {
      declare(name, schema, () => union(name, schema, file));
      return { type: name, parse: `${name}.fromJson`, encode: (value) => `${value}.toJson()` };
    }
    if (schema.enum) {
      declare(name, schema, () => enumeration(name, schema));
      return { type: name, parse: `${name}.fromJson`, encode: (value) => `${value}.value` };
    }
    // 画布文件独立于消息，解码时就要检查取值范围。
    const canvas = file === "canvas.schema.json";
    if (canvas && schema.type === "integer") {
      return { type: "int", parse: `intInRange(${schema.const ?? schema.minimum}, ${schema.const ?? schema.maximum})` };
    }
    if (canvas && schema.type === "string") {
      const rule = schema.pattern ? `pattern: RegExp(${quote(schema.pattern)})` : `min: ${schema.minLength}`;
      return { type: "String", parse: `checkedString(${schema.maxLength}, ${rule})` };
    }
    switch (schema.const === undefined ? schema.type : typeof schema.const) {
      case "string": return { type: "String", parse: "asString" };
      case "integer": return { type: "int", parse: "asInt" };
      case "number": return { type: "num", parse: "asNum" };
      case "boolean": return { type: "bool", parse: "asBool" };
      case "array": {
        const { type, parse, encode } = typeOf(schema.items, file, `${name}Item`);
        // 丢掉未知的项目限制可能扩大权限，整条消息一起跳过。
        const strict = canvas || schema.items.$ref === "#/definitions/ProjectGrant";
        const bounds = canvas ? `, min: ${schema.minItems}, max: ${schema.maxItems}` : "";
        return { type: `List<${type}>`, parse: `${strict ? "strictListOf" : "listOf"}(${parse}${bounds})`,
          encode: encode && ((value) => `[for (final e in ${value}) ${encode("e")}]`) };
      }
      case "object":
        if (!schema.properties) {
          if (typeof schema.additionalProperties !== "object") return { type: "Map<String, Object?>", parse: "mapOf(asJson)" };
          const { type, parse, encode } = typeOf(schema.additionalProperties, file, `${name}Value`);
          return { type: `Map<String, ${type}>`, parse: `mapOf(${parse})`,
            encode: encode && ((value) => `{for (final e in ${value}.entries) e.key: ${encode("e.value")}}`) };
        }
        if (schema.additionalProperties === true) return { type: "Map<String, Object?>", parse: "mapOf(asJson)" };
        declare(name, schema, () => object(name, schema, file));
        return { type: name, parse: `${name}.fromJson`, encode: (value) => `${value}.toJson()` };
    }
    throw new Error(`无法生成 Dart 类型：${name} ${JSON.stringify(schema).slice(0, 120)}`);
  }

  const fieldsOf = (name, schema, file) => Object.entries(schema.properties).filter(([key]) => key !== "type" || !schema.properties.type.const)
    .map(([key, property]) => ({ key, id: identifier(key), required: !!schema.required?.includes(key), description: property.description,
      ...typeOf(property, file, name + pascal(key)) }));

  function object(name, schema, file) {
    const tag = schema.properties.type?.const;
    const fields = fieldsOf(name, schema, file);
    // Object? 本身可空，缺省和 null 都不写出。
    const optional = (field) => field.required || field.type.endsWith("?") ? field.type : `${field.type}?`;
    return () => {
      const parents = unions.get(schema) ?? [];
      const override = parents.length ? "  @override\n" : "";
      const inherited = new Set(parents.flatMap((parent) => parent.common.map((field) => field.id)));
      const parameters = fields.map((field) => `${field.required ? "required " : ""}this.${field.id}`).join(", ");
      const read = fields.map((field) => `      ${field.id}: o.${field.required ? "required" : field.type.endsWith("?") ? "optional<Object?>" : "optional"}(${quote(field.key)}, ${field.parse}),\n`).join("");
      const write = fields.map((field) => {
        if (!field.encode) return `    ${quote(field.key)}: ${field.required ? "" : "?"}${field.id},\n`;
        return field.required ? `    ${quote(field.key)}: ${field.encode(field.id)},\n`
          : `    if (${field.id} case final v?) ${quote(field.key)}: ${field.encode("v")},\n`;
      }).join("");
      return comment(schema.description) +
        `final class ${name}${parents.length ? ` implements ${parents.map((parent) => parent.name).join(", ")}` : ""} {\n` +
        `  const ${name}(${parameters ? `{${parameters}}` : ""});\n\n` +
        `  factory ${name}.fromJson(Object? json) {\n` +
        `    ${fields.length ? "final o = " : ""}JsonObject(json${tag ? `, ${quote(tag)}` : ""});\n` +
        (file === "canvas.schema.json" && schema.additionalProperties === false ? `    o.only(const {${fields.map(f => quote(f.key)).join(", ")}});\n` : "") +
        `    return ${fields.length ? `${name}(\n${read}    )` : `const ${name}()`};\n  }\n\n` +
        fields.map((field) => comment(field.description, "  ") + (inherited.has(field.id) ? "  @override\n" : "") +
          `  final ${optional(field)} ${field.id};\n`).join("") + (fields.length ? "\n" : "") +
        `${override}  Map<String, Object?> toJson() => {\n${tag ? `    'type': ${quote(tag)},\n` : ""}${write}  };\n}\n`;
    };
  }

  function union(name, schema, file) {
    const branches = schema.oneOf.map(({ $ref }) => resolve($ref, file));
    // 各分支都有且类型相同的字段提到父类，不用先判断分支就能读。
    const parent = { name, common: [] };
    for (const branch of branches) unions.set(branch.schema, [...unions.get(branch.schema) ?? [], parent]);
    const fields = branches.map((branch) => {
      typeOf(branch.schema, branch.file, branch.name);
      return fieldsOf(branch.name, branch.schema, branch.file);
    });
    parent.common = fields[0].flatMap((field) => {
      const same = fields.map((list) => list.find((item) => item.id === field.id && item.type === field.type));
      return same.every(Boolean) ? [{ ...field, required: same.every((item) => item.required) }] : [];
    });
    const cases = branches.map((branch) => `    ${quote(branch.schema.properties.type.const)} => ${branch.name}.fromJson(json),\n`).join("");
    const isEvent = name === "SessionEvent";
    return comment(schema.description) + `sealed class ${name} {\n` +
      `  factory ${name}.fromJson(Object? json) => ${isEvent ? "eventOf(json, () => " : ""}switch (tagOf(json)) {\n${cases}` +
      `    _ => throw const UnknownVariant(),\n  }${isEvent ? ")" : ""};\n\n` +
      parent.common.map((field) => `  ${field.type}${field.required || field.type.endsWith("?") ? "" : "?"} get ${field.id};\n`).join("") +
      "  Map<String, Object?> toJson();\n}\n";
  }

  function enumeration(name, schema) {
    return comment(schema.description) + `enum ${name} {\n` +
      schema.enum.map((value) => `  ${identifier(value)}(${quote(value)})`).join(",\n") + `;\n\n` +
      `  const ${name}(this.value);\n  factory ${name}.fromJson(Object? json) => enumOf(values, json, (e) => e.value);\n\n  final String value;\n}\n`;
  }

  for (const file of ["transport.schema.json", "connection.schema.json", "feedback.schema.json", "canvas.schema.json"]) {
    const { title } = documents.get(file);
    typeOf(documents.get(file), file, title);
  }
  const body = [...declarations.values()].map(({ code }) => typeof code === "function" ? code() : code).join("\n");
  return "// 由 pnpm gen 根据 schema/v1 生成，请勿手改。\n// dart format off\n// ignore_for_file: unintended_html_in_doc_comment\n\n" +
    "import '../json.dart';\n\n" + body;
}
