/**
 * Build step 1: load.
 *
 * All reading happens here: `tokens.json`, and the util files in
 * `.chamfer/utils/`, bundled once into a temp module. Problems become
 * diagnostics, not throws.
 */
import { existsSync, readdirSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import esbuild, { type Plugin } from "esbuild";

import { TokensFileSchema } from "../schemas/schema.tokens-file.js";
import type { AnyUtilDefinition, Config, Util } from "../util/index.js";
import { builtIns, utilNameOf } from "../util/index.js";
import type { Diagnostic } from "./types.js";

/** What the bundled util files can reach while compile evaluates them. */
export type BuildGlobals = {
  config: Config;
  /** The built-in utils, already made. */
  utils: Readonly<Record<string, Util>>;
  /** Makes a custom util from its definition (runs its toVars, then toUtil). */
  make: (definition: AnyUtilDefinition) => Promise<Util>;
};

/** A util file and what it default-exports. */
export type LoadedUtil = { file: string; definition: unknown };

/** Runs the util files, in memory, against the given globals. */
export type EvaluateUtils = (globals: BuildGlobals) => Promise<LoadedUtil[]>;

export type Loaded = {
  config?: Config;
  /** The JSON Schema for tokens.json, from this package; written into _generated/ for editors. */
  jsonSchema?: string;
  evaluateUtils?: EvaluateUtils;
  diagnostics: Diagnostic[];
  /** Absolute paths of every local file (and the utils/ folder) the build depends on; `dev` watches them. */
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

/** Projects with a `config.ts` (template API v1) still use the legacy build. */
export function isLegacyProject(chamferDir: string): boolean {
  return existsSync(path.resolve(chamferDir, "config.ts"));
}

/**
 * Where tokens.json's `$schema` should point: the copy the build writes,
 * which always matches the installed chamfer version and needs no network.
 */
export const TOKENS_SCHEMA_REF = "./_generated/tokens.schema.json";

const GLOBALS_KEY = Symbol.for("chamfer.build");
const GLOBALS = `globalThis[Symbol.for("chamfer.build")]`;

/** The util files: `.chamfer/utils/*.ts`, sorted. */
export function findUtilFiles(chamferDir: string): string[] {
  const dir = path.resolve(chamferDir, "utils");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") && !f.includes(".test."))
    .sort()
    .map((f) => path.resolve(dir, f));
}

/**
 * Util files import `../_generated/make*.js` (and `config.js`, `tokens.js`).
 * Serve those from memory, so the utils can run before anything is written
 * and the very first build works before `_generated/` exists.
 */
function inMemoryGenerated(utilFiles: string[]): Plugin {
  const custom = new Map(
    utilFiles.map((file) => [utilNameOf(path.basename(file, ".ts")), file] as const)
  );
  const builtIn = new Set(Object.keys(builtIns));
  return {
    name: "chamfer-in-memory-generated",
    setup(build) {
      build.onResolve({ filter: /_generated\/[\w-]+(\.js|\.ts)?$/ }, (args) => ({
        path: path.basename(args.path).replace(/\.(js|ts)$/, ""),
        namespace: "chamfer"
      }));
      build.onLoad({ filter: /.*/, namespace: "chamfer" }, ({ path: name }) => {
        const resolveDir = path.dirname(utilFiles[0] ?? ".");
        if (name === "config") {
          return { contents: `export const config = ${GLOBALS}.config;`, loader: "js" };
        }
        if (name === "tokens") return { contents: "export {};", loader: "js" };
        if (name === "index") {
          const all = [...builtIn, ...custom.keys()];
          return {
            contents: all
              .map((util) => `export { ${util} } from "./_generated/${util}.js";`)
              .join("\n"),
            loader: "js",
            resolveDir
          };
        }
        if (builtIn.has(name)) {
          return { contents: `export const ${name} = ${GLOBALS}.utils.${name};`, loader: "js" };
        }
        const file = custom.get(name);
        if (file) {
          return {
            contents: `import definition from ${JSON.stringify(file)};\nexport const ${name} = await ${GLOBALS}.make(definition);`,
            loader: "js",
            resolveDir
          };
        }
        return {
          errors: [
            { text: `_generated/${name} doesn't exist: no built-in or utils/ file makes it.` }
          ]
        };
      });
    }
  };
}

export async function load(chamferDir: string): Promise<Loaded> {
  const diagnostics: Diagnostic[] = [];
  const tokensFile = path.resolve(chamferDir, "tokens.json");
  const utilsDir = path.resolve(chamferDir, "utils");
  const utilFiles = findUtilFiles(chamferDir);
  // Inside .chamfer/ so the bundle's bare imports (@chamfer-css/core/util)
  // resolve from the project's own node_modules.
  const outfile = path.resolve(chamferDir, `.utils-${process.pid}-${Date.now()}.mjs`);
  const loaded: Loaded = {
    diagnostics,
    inputs: [tokensFile, utilsDir],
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
    const parsed = TokensFileSchema.safeParse(raw);
    if (parsed.success) {
      const { $schema: _schema, ...config } = parsed.data;
      loaded.config = config;
    }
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

  // utils/*.ts, bundled once
  if (utilFiles.length === 0) {
    loaded.evaluateUtils = async () => [];
    return loaded;
  }
  const entry = [
    // `* as`: a file without a default export reaches compile, which says what's wrong.
    ...utilFiles.map((file, i) => `import * as u${i} from ${JSON.stringify(file)};`),
    `export default [${utilFiles.map((file, i) => `[${JSON.stringify(file)}, u${i}.default]`).join(", ")}];`
  ].join("\n");
  try {
    const result = await esbuild.build({
      stdin: {
        contents: entry,
        resolveDir: utilsDir,
        sourcefile: "chamfer-utils.js",
        loader: "js"
      },
      outfile,
      bundle: true,
      format: "esm",
      platform: "node",
      packages: "external",
      metafile: true,
      logLevel: "silent",
      plugins: [inMemoryGenerated(utilFiles)]
    });
    loaded.inputs.push(
      ...Object.keys(result.metafile.inputs)
        .filter((input) => !input.startsWith("chamfer:") && !input.includes("chamfer-utils.js"))
        .map((input) => path.resolve(input))
    );
    let run = 0;
    loaded.evaluateUtils = async (globals) => {
      (globalThis as Record<symbol, unknown>)[GLOBALS_KEY] = globals;
      // A fresh module instance per evaluation, so `dev` rebuilds see new values.
      const mod = (await import(`${pathToFileURL(outfile).href}?run=${run++}`)) as {
        default: [string, unknown][];
      };
      return mod.default.map(([file, definition]) => ({ file, definition }));
    };
  } catch (error) {
    const errors = (
      error as { errors?: { text: string; location?: { file: string; line: number } | null }[] }
    ).errors ?? [{ text: (error as Error).message }];
    for (const e of errors) {
      const where = e.location ? ` (${e.location.file}:${e.location.line})` : "";
      diagnostics.push({
        level: "error",
        code: "utils-unbuildable",
        message: `utils/: ${e.text}${where}`
      });
    }
  }

  return loaded;
}
