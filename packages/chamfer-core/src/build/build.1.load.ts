/**
 * Build stage 1: load.
 *
 * Finds the project's `.chamfer/` directory and resolves its token
 * definition from `config.ts` or `tokens.json`.
 */
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";

import esbuild from "esbuild";

import type { ChamferDefinition } from "../defineTokens.js";
import { TokensSchema } from "../schemas/schema.js";

export type LoadedChamferDefinition = {
  definition: ChamferDefinition;
  /**
   * Which file the definition came from.
   */
  source: "config.ts" | "tokens.json";
  /**
   * Absolute paths of every local file the definition depends on (config.ts,
   * tokens.json, any custom template files it imports). This is what `dev`
   * watches, so editing an imported template file triggers a rebuild too.
   */
  inputs: string[];
};

/**
 * Walks up from `startDir` looking for a `.chamfer/` directory that contains
 * either `config.ts` or `tokens.json`. Returns the absolute path to that
 * `.chamfer/` directory, or null.
 */
export function findChamferDir(startDir: string): string | null {
  let dir = startDir;
  while (true) {
    const chamferDir = path.resolve(dir, ".chamfer");
    if (
      existsSync(path.resolve(chamferDir, "config.ts")) ||
      existsSync(path.resolve(chamferDir, "tokens.json"))
    ) {
      return chamferDir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function isChamferDefinition(value: unknown): value is ChamferDefinition {
  return (
    typeof value === "object" &&
    value !== null &&
    "config" in value &&
    "templates" in value &&
    Array.isArray((value as { templates: unknown }).templates)
  );
}

/**
 * Resolves the project's token definition from a `.chamfer/` directory.
 *
 * `config.ts` is the entry point when it exists. Its default export may be
 * either:
 *   - the result of `defineTokens({ tokens, templates })` (custom templates), or
 *   - a plain tokens object (e.g. `import tokens from "./tokens.json"; export default tokens;`)
 *
 * Without a `config.ts`, `tokens.json` is read directly.
 *
 * `config.ts` is compiled with esbuild into a temporary `.mjs` file (same
 * approach fizmoo uses for `.fizmoo/config.ts`) so it can import JSON,
 * TypeScript template files and `@chamfer-css/core` without the consumer
 * needing a TS loader.
 */
export async function loadChamferDefinition(chamferDir: string): Promise<LoadedChamferDefinition> {
  const configFile = path.resolve(chamferDir, "config.ts");
  const tokensFile = path.resolve(chamferDir, "tokens.json");

  if (!existsSync(configFile)) {
    const raw = JSON.parse(await readFile(tokensFile, "utf8"));
    return {
      definition: { config: TokensSchema.parse(raw), templates: [] },
      source: "tokens.json",
      inputs: [tokensFile]
    };
  }

  const tempFile = path.resolve(chamferDir, `_config.${Date.now()}.mjs`);
  try {
    const result = await esbuild.build({
      entryPoints: [configFile],
      outfile: tempFile,
      bundle: true,
      format: "esm",
      platform: "node",
      packages: "external",
      metafile: true,
      logLevel: "silent"
    });

    const inputs = Object.keys(result.metafile.inputs)
      .map((input) => path.resolve(process.cwd(), input))
      .filter((input) => !input.includes(`${path.sep}node_modules${path.sep}`));

    const mod = await import(tempFile);
    const exported: unknown = mod.default;
    if (exported === undefined) {
      throw new Error(
        `${path.relative(process.cwd(), configFile)} must have a default export: \`export default defineTokens({ tokens, templates: [] })\``
      );
    }

    const definition: ChamferDefinition = isChamferDefinition(exported)
      ? exported
      : { config: TokensSchema.parse(exported), templates: [] };

    return { definition, source: "config.ts", inputs };
  } finally {
    await rm(tempFile, { force: true }).catch(() => {});
  }
}
