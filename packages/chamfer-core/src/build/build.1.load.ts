/**
 * Build step 1: load.
 *
 * All reading happens here: `tokens.json`, and the project's `theme.ts`,
 * bundled once into a temp module. Problems become diagnostics, not throws.
 */
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import esbuild, { type Plugin } from "esbuild";

import { ConfigSchema, type ChamferConfig } from "../schemas/schema.js";
import type { Theme, Tokens } from "../theme/theme.js";
import type { Diagnostic } from "./types.js";

export type ResolvedTokens = { prefix: string; tokens: Tokens };

/** Runs `theme.ts` against the given tokens, in memory. */
export type EvaluateTheme = (resolved: ResolvedTokens) => Promise<Theme<Tokens, unknown>>;

export type Loaded = {
  config?: ChamferConfig;
  /** The JSON Schema for tokens.json, from this package; written into _generated/ for editors. */
  jsonSchema?: string;
  evaluateTheme?: EvaluateTheme;
  diagnostics: Diagnostic[];
  /** Absolute paths of every local file the build depends on; `dev` watches them. */
  inputs: string[];
  /** Removes the temp module. Always call it. */
  dispose(): Promise<void>;
};

/**
 * Walks up from `startDir` looking for a `.chamfer/` directory that contains
 * `tokens.json` (or a legacy `config.ts`). Returns its absolute path, or null.
 */
export function findChamferDir(startDir: string): string | null {
  let dir = startDir;
  while (true) {
    const chamferDir = path.resolve(dir, ".chamfer");
    if (
      existsSync(path.resolve(chamferDir, "tokens.json")) ||
      existsSync(path.resolve(chamferDir, "config.ts"))
    ) {
      return chamferDir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** Projects with a `theme.ts` use this build; others use the legacy one. */
export function hasTheme(chamferDir: string): boolean {
  return existsSync(path.resolve(chamferDir, "theme.ts"));
}

const TOKENS_KEY = Symbol.for("chamfer.resolved-tokens");

/**
 * Where tokens.json's `$schema` should point: the copy the build writes,
 * which always matches the installed chamfer version and needs no network.
 */
export const TOKENS_SCHEMA_REF = "./_generated/tokens.schema.json";

/**
 * `theme.ts` imports `./_generated/tokens.js`. Serve it from memory instead,
 * so compile can run the theme against tokens that aren't on disk yet and
 * nothing is written until every step succeeds. This also lets the very
 * first build work before `_generated/` exists.
 */
const inMemoryTokens: Plugin = {
  name: "chamfer-in-memory-tokens",
  setup(build) {
    build.onResolve({ filter: /_generated\/tokens(\.js|\.ts)?$/ }, () => ({
      path: "resolved-tokens",
      namespace: "chamfer"
    }));
    build.onLoad({ filter: /.*/, namespace: "chamfer" }, () => ({
      contents: `export default globalThis[Symbol.for("chamfer.resolved-tokens")];`,
      loader: "js"
    }));
  }
};

export async function load(chamferDir: string): Promise<Loaded> {
  const diagnostics: Diagnostic[] = [];
  const tokensFile = path.resolve(chamferDir, "tokens.json");
  const themeFile = path.resolve(chamferDir, "theme.ts");
  // Inside .chamfer/ so the bundle's bare imports (@chamfer-css/core/theme)
  // resolve from the project's own node_modules.
  const outfile = path.resolve(chamferDir, `.theme-${process.pid}-${Date.now()}.mjs`);
  const loaded: Loaded = {
    diagnostics,
    inputs: [tokensFile],
    dispose: () => rm(outfile, { force: true })
  };

  // tokens.json
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(tokensFile, "utf8"));
  } catch (error) {
    diagnostics.push({
      level: "error",
      code: "tokens-unreadable",
      message: `Can't read tokens.json: ${(error as Error).message}`
    });
  }
  if (raw !== undefined) {
    const schemaRef = (raw as { $schema?: unknown }).$schema;
    if (schemaRef !== TOKENS_SCHEMA_REF) {
      diagnostics.push({
        level: "warning",
        code: "tokens-schema-ref",
        message: `Set "$schema": "${TOKENS_SCHEMA_REF}" so your editor validates tokens.json.`,
        path: "$schema"
      });
    }
    const parsed = ConfigSchema.safeParse(raw);
    if (parsed.success) loaded.config = parsed.data;
    for (const issue of parsed.error?.issues ?? []) {
      diagnostics.push({
        level: "error",
        code: "tokens-invalid",
        message: issue.message,
        path: issue.path.join(".")
      });
    }
  }

  // The JSON Schema that ships with this package (src/ in dev, dist/ when published)
  try {
    loaded.jsonSchema = await readFile(
      new URL("../schemas/tokens.schema.json", import.meta.url),
      "utf8"
    );
  } catch {
    diagnostics.push({
      level: "warning",
      code: "tokens-schema-missing",
      message:
        "This @chamfer-css/core install has no tokens.schema.json; editor validation is unavailable."
    });
  }

  // theme.ts, bundled once
  try {
    const result = await esbuild.build({
      entryPoints: [themeFile],
      outfile,
      bundle: true,
      format: "esm",
      platform: "node",
      packages: "external",
      metafile: true,
      logLevel: "silent",
      plugins: [inMemoryTokens]
    });
    loaded.inputs.push(
      ...Object.keys(result.metafile.inputs)
        .filter((input) => !input.startsWith("chamfer:"))
        .map((input) => path.resolve(input))
    );
    let run = 0;
    loaded.evaluateTheme = async (resolved) => {
      (globalThis as Record<symbol, unknown>)[TOKENS_KEY] = resolved;
      // A fresh module instance per evaluation, so `dev` rebuilds see new tokens.
      const mod = (await import(`${pathToFileURL(outfile).href}?run=${run++}`)) as {
        theme?: Theme<Tokens, unknown>;
      };
      if (!mod.theme?.tokens) {
        throw new Error("theme.ts must `export const theme = createTheme(tokens)…`");
      }
      return mod.theme;
    };
  } catch (error) {
    const errors = (
      error as { errors?: { text: string; location?: { file: string; line: number } | null }[] }
    ).errors ?? [{ text: (error as Error).message }];
    for (const e of errors) {
      const where = e.location ? ` (${e.location.file}:${e.location.line})` : "";
      diagnostics.push({
        level: "error",
        code: "theme-unbuildable",
        message: `theme.ts: ${e.text}${where}`
      });
    }
  }

  return loaded;
}
