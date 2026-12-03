/** Extract compact synthetic-data schemas from the existing RTK Query response types. */
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const output = path.join(root, "src/infrastructure/mock/generated");
const config = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
const spec = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const program = ts.createProgram(spec.fileNames, spec.options);
const checker = program.getTypeChecker();
const sourceFiles = program
  .getSourceFiles()
  .filter(
    (file) =>
      file.fileName.includes("/infrastructure/states/redux/Apis/") &&
      !file.fileName.includes("/node_modules/")
  );

const property = (node, name) =>
  node?.properties?.find((p) => p.name?.getText().replace(/['"]/g, "") === name);
const unwrap = (node) =>
  ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;
const returnValue = (node) => {
  if (!node?.body) return undefined;
  const body = unwrap(node.body);
  return ts.isBlock(body) ? body.statements.find(ts.isReturnStatement)?.expression : body;
};
const resolve = (node) => {
  if (!node) return undefined;
  let symbol = checker.getSymbolAtLocation(node);
  if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  return symbol?.valueDeclaration ?? symbol?.declarations?.[0];
};
function reducerFor(call) {
  if (!ts.isPropertyAccessExpression(call.expression))
    return property(call.arguments[0], "reducerPath")?.initializer?.text;
  if (call.expression.name.text !== "injectEndpoints") return undefined;
  const owner = resolve(call.expression.expression);
  return owner?.initializer && ts.isCallExpression(owner.initializer)
    ? reducerFor(owner.initializer)
    : undefined;
}

const nullish =
  ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void | ts.TypeFlags.Never;
const schema = (type, node, depth = 0, chain = []) => {
  if (depth > 8 || chain.includes(type)) return null;
  if (type.isUnion()) {
    const variants = type.types.filter((value) => !(value.flags & nullish));
    if (variants.length === 0) return null;
    if (
      variants.every(
        (value) => value.isLiteral() || value.flags & ts.TypeFlags.BooleanLiteral
      )
    ) {
      return [
        "e",
        variants
          .slice(0, 40)
          .map((value) =>
            value.isLiteral() ? value.value : checker.typeToString(value) === "true"
          ),
      ];
    }
    const nonEmptyObjects = variants.find(
      (value) => value.getProperties().length && value.flags & ts.TypeFlags.Object
    );
    return schema(nonEmptyObjects ?? variants[0], node, depth, chain);
  }
  if (type.isLiteral()) return ["e", [type.value]];
  if (type.flags & ts.TypeFlags.BooleanLike) return "b";
  if (type.flags & ts.TypeFlags.NumberLike) return "n";
  if (type.flags & ts.TypeFlags.StringLike) return "s";
  const name = type.symbol?.name || type.aliasSymbol?.name;
  if (name === "Blob" || name === "File" || name === "ArrayBuffer") return "file";
  if (name === "Date") return "s";
  const next = [...chain, type];
  if (checker.isArrayType(type)) {
    const item = checker.getTypeArguments(type)[0];
    return ["a", item ? schema(item, node, depth + 1, next) : null];
  }
  if (checker.isTupleType(type)) {
    return [
      "t",
      checker.getTypeArguments(type).map((item) => schema(item, node, depth + 1, next)),
    ];
  }
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return null;
  if (!(type.flags & ts.TypeFlags.Object)) return null;
  const props = {};
  for (const prop of type.getProperties().slice(0, 110)) {
    if (["__proto__", "constructor", "prototype"].includes(prop.name)) continue;
    const value = checker.getTypeOfSymbolAtLocation(
      prop,
      prop.valueDeclaration ?? prop.declarations?.[0] ?? node
    );
    if (!value.getCallSignatures().length)
      props[prop.name] = schema(value, node, depth + 1, next);
  }
  if (!Object.keys(props).length) {
    const index = type.getStringIndexType();
    return index ? ["r", schema(index, node, depth + 1, next)] : null;
  }
  return props;
};

const byReducer = new Map();
let count = 0;
for (const file of sourceFiles) {
  function walk(node) {
    if (ts.isCallExpression(node) && property(node.arguments[0], "endpoints")) {
      const reducer = reducerFor(node);
      const endpoints = returnValue(
        property(node.arguments[0], "endpoints")?.initializer
      );
      if (reducer && endpoints && ts.isObjectLiteralExpression(endpoints)) {
        const group = byReducer.get(reducer) ?? {};
        for (const def of endpoints.properties) {
          const endpoint = def.name?.getText();
          const config = def.initializer;
          if (!endpoint || !config?.typeArguments?.length || !config.arguments?.[0])
            continue;
          const argument = config.arguments[0];
          const transform = property(argument, "transformResponse");
          const transformNode = transform?.initializer ?? transform;
          const declaration =
            transformNode?.parameters?.[0]?.type ??
            resolve(transformNode)?.initializer?.parameters?.[0]?.type;
          const annotation = declaration ?? config.typeArguments[0];
          const type = checker.getTypeFromTypeNode(annotation);
          let payload = schema(type, annotation);
          if (!declaration && transform) {
            const expression = transformNode?.body?.getText() ?? "";
            const varName = transformNode?.parameters?.[0]?.name.getText();
            const match =
              varName &&
              expression.match(
                new RegExp(`^\\(?${varName}\\??\\.([A-Za-z_$][\\w$]*)\\)?$`)
              );
            if (match) payload = { [match[1]]: payload };
          }
          // The legacy formatter turns a raw array into GENERAL_RESPONSE.data.
          // Its callback annotation sometimes describes the wrapped return rather than the input.
          const expression = returnValue(transformNode);
          if (expression && ts.isCallExpression(expression) &&
              resolve(expression.expression)?.getSourceFile().fileName.endsWith("/ResponseTransformer.ts") &&
              payload?.data && Array.isArray(payload.data) && payload.data[0] === "a") {
            payload = payload.data;
          }
          if (payload === null) continue;
          const query = returnValue(property(argument, "query")?.initializer);
          const method = property(query, "method")?.initializer?.text ?? "GET";
          group[endpoint] = [payload, method];
          count++;
        }
        byReducer.set(reducer, group);
      }
    }
    ts.forEachChild(node, walk);
  }
  walk(file);
}
fs.mkdirSync(output, { recursive: true });
const loaders = {};
for (const [reducer, endpoints] of [...byReducer].sort(([a], [b]) =>
  a.localeCompare(b)
)) {
  if (!Object.keys(endpoints).length) continue;
  const file = reducer.replaceAll("/", "-");
  loaders[reducer] = file;
  const entries = Object.entries(endpoints).sort(([a], [b]) => a.localeCompare(b));
  fs.writeFileSync(
    path.join(output, file + ".ts"),
    "// Generated by scripts/demo-fixtures/generate.mjs; do not edit.\nconst schemas: unknown = {\n" +
      entries
        .map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
        .join(",\n") +
      "\n};\nexport default schemas;\n"
  );
}
fs.writeFileSync(
  path.join(output, "loadSchemas.ts"),
  "// Generated by scripts/demo-fixtures/generate.mjs; do not edit.\n" +
    "export const schemaLoaders: Readonly<Record<string, () => Promise<{ default: unknown }>>> = {\n" +
    Object.entries(loaders)
      .map(
        ([reducer, file]) => `  ${JSON.stringify(reducer)}: () => import("./${file}"),\n`
      )
      .join("") +
    "};\n"
);
console.log(
  `Generated ${count} sample schemas across ${Object.keys(loaders).length} API slices.`
);
