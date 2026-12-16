/**
 * Scaffolding for `keyline init` and `keyline add util`. Node-only.
 *
 * The text-building functions are pure (and tested); `writeProject` and
 * `addUtil` do the file I/O.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { writeFileRecursive } from "@green-flash/ts-utils/node";

import { TOKENS_SCHEMA_REF } from "./build/build.1.load.js";
import { RESERVED_UTIL_NAMES, toKebab, utilNameOf } from "./runtime/index.js";
import { TokensFileSchema, UtilNameSchema } from "./schemas/schema.tokens-file.js";

/** The starting `.keyline/tokens.json`: every section, with its defaults. Pure. */
export function tokensFileContents(prefix: string): string {
  const defaults = TokensFileSchema.parse({ prefix });
  return JSON.stringify({ $schema: TOKENS_SCHEMA_REF, ...defaults }, null, 2) + "\n";
}

/**
 * Creates `.keyline/tokens.json` in `rootDir`. Never overwrites: an existing
 * file is left alone and reported.
 */
export async function writeProject(rootDir: string, prefix: string) {
  const keylineDir = path.resolve(rootDir, ".keyline");
  const file = path.resolve(keylineDir, "tokens.json");
  if (existsSync(file)) return { keylineDir, created: [], skipped: ["tokens.json"] };
  await writeFileRecursive(file, tokensFileContents(prefix));
  return { keylineDir, created: ["tokens.json"], skipped: [] };
}

// ---- keyline init: the runtime dependency -----------------------------------

const CORE = "@keylinejs/core";

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

/** Walks up from `dir` to the first folder holding `file`. */
function findUp(dir: string, file: string): string | null {
  for (let at = path.resolve(dir); ; at = path.dirname(at)) {
    if (existsSync(path.join(at, file))) return at;
    if (path.dirname(at) === at) return null;
  }
}

/**
 * The package manager to install with: the one running this command
 * (`npm_config_user_agent`, set by npm, pnpm, yarn and bun), else the one
 * whose lockfile is nearest, else npm. Pure apart from reading the disk.
 */
export function detectPackageManager(
  dir: string,
  userAgent = process.env.npm_config_user_agent
): PackageManager {
  const fromAgent = userAgent?.split("/")[0];
  if (fromAgent === "pnpm" || fromAgent === "yarn" || fromAgent === "bun" || fromAgent === "npm") {
    return fromAgent;
  }
  const lockfiles: [string, PackageManager][] = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
    ["package-lock.json", "npm"]
  ];
  for (let at = path.resolve(dir); ; at = path.dirname(at)) {
    for (const [file, manager] of lockfiles) {
      if (existsSync(path.join(at, file))) return manager;
    }
    if (path.dirname(at) === at) return "npm";
  }
}

/** The command that adds `spec` to the dependencies. Pure. */
export function installCommand(manager: PackageManager, spec: string): string[] {
  return manager === "npm" ? ["npm", "install", spec] : [manager, "add", spec];
}

/** This package's version: the CLI installs the core it was built with. */
function coreVersion(): string {
  const dir = findUp(import.meta.dirname, "package.json");
  return JSON.parse(readFileSync(path.join(dir!, "package.json"), "utf8")).version;
}

export type CoreDependency =
  | { status: "present"; packageDir: string }
  | { status: "installed"; packageDir: string; command: string }
  | { status: "skipped" | "failed"; packageDir: string | null; command: string; reason: string };

/**
 * Generated files import `@keylinejs/core` at runtime, so the app needs it in
 * `dependencies`. Adds it to the nearest package.json with the project's
 * package manager, at the version this build runs, unless it's there
 * already. Never throws: when it can't install (`install: false`, no
 * package.json, the install fails) it returns the command to run instead.
 */
export function ensureCoreDependency(
  rootDir: string,
  options: { install?: boolean } = {}
): CoreDependency {
  const packageDir = findUp(rootDir, "package.json");
  // Package managers save it as ^<version>.
  const spec = `${CORE}@${coreVersion()}`;
  const command = installCommand(detectPackageManager(packageDir ?? rootDir), spec);
  const shown = command.join(" ");
  if (!packageDir) {
    return { status: "skipped", packageDir, command: shown, reason: "no package.json found" };
  }
  const pkg = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));
  if (pkg.dependencies?.[CORE] || pkg.devDependencies?.[CORE] || pkg.peerDependencies?.[CORE]) {
    return { status: "present", packageDir };
  }
  if (options.install === false) {
    return { status: "skipped", packageDir, command: shown, reason: "--skip-install" };
  }
  const result = spawnSync(command[0], command.slice(1), {
    cwd: packageDir,
    stdio: "inherit",
    shell: process.platform === "win32"
  });
  if (result.status === 0) return { status: "installed", packageDir, command: shown };
  return {
    status: "failed",
    packageDir,
    command: shown,
    reason: result.error?.message ?? `exited with ${result.status}`
  };
}

// ---- keyline add util --------------------------------------------------------

/** "drop-shadow" | "drop_shadow" | "dropShadow" → "dropShadow". */
export function toUtilKey(name: string): string {
  return name.trim().replace(/[-_\s]+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase());
}

/** The starting `.keyline/utils/<name>.ts`: one CSS variable per value. Pure. */
export function utilFileContents(name: string, prefix = "<prefix>"): string {
  return `import { defineUtil } from "@keylinejs/core";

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
 * `keyline add util <name>`: `.keyline/utils/<name>.ts` and an empty
 * `custom.<name>` in tokens.json. Refuses to overwrite either.
 */
export async function addUtil(keylineDir: string, rawName: string) {
  const name = toUtilKey(rawName);
  if (!UtilNameSchema.safeParse(name).success) {
    throw new Error(
      `"${rawName}" can't be a util name: use letters and numbers (drop-shadow, elevation).`
    );
  }
  if (RESERVED_UTIL_NAMES.includes(name)) {
    throw new Error(`"${name}" is taken by a built-in util.`);
  }

  const tokensFile = path.resolve(keylineDir, "tokens.json");
  const utilFile = path.resolve(keylineDir, "utils", `${name}.ts`);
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
