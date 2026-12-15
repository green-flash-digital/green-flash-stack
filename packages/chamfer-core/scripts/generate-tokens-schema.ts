import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { z } from "zod";

import { TokensFileSchema } from "../src/schemas/schema.tokens-file.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, "../src/schemas/tokens.schema.json");

// zod 4's own converter ("input": fields with defaults are optional in tokens.json)
const { $schema: _ignored, ...zodSchema } = z.toJSONSchema(TokensFileSchema, {
  target: "draft-7",
  io: "input",
  unrepresentable: "any"
}) as { $schema?: string; properties?: Record<string, unknown>; [key: string]: unknown };

const schema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://schemas.greenflash.digital/chamfer-tokens.json",
  title: "ChamferTokens",
  description:
    "Token values for a chamfer-css design system (.chamfer/tokens.json). Studio edits the built-in sections; custom.<name> holds the values of .chamfer/utils/<name>.ts.",
  ...zodSchema,
  properties: {
    $schema: { type: "string" },
    ...zodSchema.properties
  }
};

fs.writeFileSync(outPath, JSON.stringify(schema, null, 2) + "\n");
console.log(`✓ Generated ${path.relative(path.resolve(__dirname, ".."), outPath)}`);
