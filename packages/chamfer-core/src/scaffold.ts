/**
 * Scaffolding for `chamfer init` and `chamfer add util`. Node-only.
 *
 * The text-building functions are pure (and tested); `writeProject` and
 * `addUtil` do the file I/O.
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { writeFileRecursive } from "@green-flash/ts-utils/node";

import { TOKENS_SCHEMA_REF } from "./build/build.1.load.js";
import { RESERVED_UTIL_NAMES, toKebab, utilNameOf } from "./runtime/index.js";
import { TokensFileSchema, UtilNameSchema } from "./schemas/schema.tokens-file.js";

/** The starting `.chamfer/tokens.json`: every section, with its defaults. Pure. */
export function tokensFileContents(prefix: string): string {
  const defaults = TokensFileSchema.parse({ prefix });
  return JSON.stringify({ $schema: TOKENS_SCHEMA_REF, ...defaults }, null, 2) + "\n";
}

/**
 * Creates `.chamfer/tokens.json` in `rootDir`. Never overwrites: an existing
 * file is left alone and reported.
 */
export async function writeProject(rootDir: string, prefix: string) {
  const chamferDir = path.resolve(rootDir, ".chamfer");
  const file = path.resolve(chamferDir, "tokens.json");
  if (existsSync(file)) return { chamferDir, created: [], skipped: ["tokens.json"] };
  await writeFileRecursive(file, tokensFileContents(prefix));
  return { chamferDir, created: ["tokens.json"], skipped: [] };
}

// ---- chamfer add util --------------------------------------------------------

/** "drop-shadow" | "drop_shadow" | "dropShadow" → "dropShadow". */
export function toUtilKey(name: string): string {
  return name.trim().replace(/[-_\s]+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase());
}

/** The starting `.chamfer/utils/<name>.ts`: one CSS variable per value. Pure. */
export function utilFileContents(name: string, prefix = "<prefix>"): string {
  return `import { defineUtil } from "@chamfer-css/core/runtime";

import type { Token } from "../_generated/tokens.js";

/**
 * ${utilNameOf(name)}("<token>") → var(--${prefix}-${toKebab(name)}-<token>)
 * Values: tokens.json → custom.${name}
 */
export default defineUtil({
  name: "${name}",
  // tokens.json → this util's CSS variables (token name → CSS value)
  toVars: (config) => ({ ...config.custom.${name} }),
  // what toVars returned, then helpers → the util (it must return a string)
  toUtil:
    (_vars, { cssVar }) =>
    (token: Token<"${name}">) =>
      cssVar(token)
});
`;
}

/**
 * `chamfer add util <name>`: `.chamfer/utils/<name>.ts` and an empty
 * `custom.<name>` in tokens.json. Refuses to overwrite either.
 */
export async function addUtil(chamferDir: string, rawName: string) {
  const name = toUtilKey(rawName);
  if (!UtilNameSchema.safeParse(name).success) {
    throw new Error(
      `"${rawName}" can't be a util name: use letters and numbers (drop-shadow, elevation).`
    );
  }
  if (RESERVED_UTIL_NAMES.includes(name)) {
    throw new Error(`"${name}" is taken by a built-in util.`);
  }

  const tokensFile = path.resolve(chamferDir, "tokens.json");
  const utilFile = path.resolve(chamferDir, "utils", `${name}.ts`);
  if (existsSync(utilFile)) throw new Error(`utils/${name}.ts already exists.`);
  const raw = JSON.parse(await readFile(tokensFile, "utf8")) as {
    prefix?: string;
    custom?: Record<string, unknown>;
  };
  if (raw.custom?.[name]) throw new Error(`tokens.json already has custom.${name}.`);

  raw.custom = { ...raw.custom, [name]: {} };
  await writeFile(tokensFile, JSON.stringify(raw, null, 2) + "\n");
  await writeFileRecursive(utilFile, utilFileContents(name, raw.prefix));
  return { name, util: utilNameOf(name), file: utilFile };
}
