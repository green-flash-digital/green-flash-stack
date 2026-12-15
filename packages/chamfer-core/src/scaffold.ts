/**
 * Scaffolding for `chamfer init` and `chamfer add util`. Node-only.
 *
 * The text-building functions are pure (and tested); the `write*` / `add*`
 * functions do the file I/O.
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { writeFileRecursive } from "@green-flash/ts-utils/node";

import { TOKENS_SCHEMA_REF } from "./build/build.1.load.js";
import { TokensSchema, type ChamferConfig } from "./schemas/schema.js";
import { BUILT_IN_NAMESPACES } from "./theme/built-ins/index.js";

/** Every built-in util, in the order `theme.ts` exports them. */
export const BUILT_IN_UTILS = [
  "makeColor",
  "makeSemanticColor",
  "makeLightDark",
  "makeSpace",
  "makeSize",
  "makeResponsive",
  "makeFontFamily",
  "makeFontWeight",
  "makeFontVariant",
  "makeCustom",
  "makeRem",
  "makePx",
  "makeReset",
  "makeVisuallyHidden"
] as const;

/** The starting `.chamfer/theme.ts`. Pure. */
export function themeFileContents(): string {
  return `/**
 * Your design system's utils. Token VALUES live in tokens.json (Studio edits
 * them); \`chamfer build\` resolves them into ./_generated/tokens.ts.
 *
 * Add utils with \`.use({ tokens?, utils? })\`, or \`chamfer add util <name>\`.
 */
import { createTheme } from "@chamfer-css/core/theme";

import tokens from "./_generated/tokens.js";

export const theme = createTheme(tokens);

export const {
${BUILT_IN_UTILS.map((name) => `  ${name}`).join(",\n")}
} = theme.utils;
`;
}

/** The starting `.chamfer/tokens.json`. Pure. */
export function tokensFileContents(prefix: string): string {
  const defaults = TokensSchema.parse({ runtime: { prefix } } as ChamferConfig);
  return JSON.stringify({ $schema: TOKENS_SCHEMA_REF, ...defaults }, null, 2) + "\n";
}

/**
 * Creates `.chamfer/tokens.json` and `.chamfer/theme.ts` in `rootDir`.
 * Never overwrites: existing files are left alone and reported.
 */
export async function writeThemeProject(rootDir: string, prefix: string) {
  const chamferDir = path.resolve(rootDir, ".chamfer");
  const files = {
    "tokens.json": tokensFileContents(prefix),
    "theme.ts": themeFileContents()
  };
  const created: string[] = [];
  const skipped: string[] = [];
  for (const [name, contents] of Object.entries(files)) {
    const file = path.resolve(chamferDir, name);
    if (existsSync(file)) {
      skipped.push(name);
      continue;
    }
    await writeFileRecursive(file, contents);
    created.push(name);
  }
  return { chamferDir, created, skipped };
}

// ---- chamfer add util --------------------------------------------------------

/** "focus-ring" | "focus_ring" | "focusRing" → "focusRing". */
export function toNamespace(name: string): string {
  return name.trim().replace(/[-_\s]+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase());
}

/** "focusRing" → "makeFocusRing". */
export function toUtilName(namespace: string): string {
  return `make${namespace.charAt(0).toUpperCase()}${namespace.slice(1)}`;
}

/**
 * Index of the `;` that ends the statement starting at `start`, skipping
 * brackets, strings, template literals and comments. -1 if there isn't one.
 */
function statementEnd(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (c === "/" && source[i + 1] === "/") {
      i = source.indexOf("\n", i);
      if (i === -1) return -1;
    } else if (c === "/" && source[i + 1] === "*") {
      i = source.indexOf("*/", i) + 1;
      if (i === 0) return -1;
    } else if (c === '"' || c === "'" || c === "`") {
      for (i++; i < source.length && source[i] !== c; i++) {
        if (source[i] === "\\") i++;
      }
    } else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === ";" && depth === 0) return i;
  }
  return -1;
}

/**
 * Adds `.use({ utils: ({ vars }) => ({ makeX: vars.x }) })` to the theme
 * chain, and `makeX` to the `= theme.utils` export list if there is one.
 * Returns null when theme.ts doesn't have the expected shape. Pure.
 */
export function addUtilToThemeSource(source: string, namespace: string): string | null {
  const utilName = toUtilName(namespace);
  const themeStart = source.search(/export const theme\s*=/);
  if (themeStart === -1) return null;
  const end = statementEnd(source, themeStart);
  if (end === -1) return null;

  const accessor = /^[A-Za-z_$][\w$]*$/.test(namespace)
    ? `vars.${namespace}`
    : `vars["${namespace}"]`;
  const use = `\n  // values: tokens.json → scales.${namespace}\n  .use({ utils: ({ vars }) => ({ ${utilName}: ${accessor} }) })`;
  let next = source.slice(0, end) + use + source.slice(end);

  const exportsMatch = /export const \{([^}]*)\}\s*=\s*theme\.utils\s*;/.exec(next);
  if (exportsMatch) {
    const names = exportsMatch[1]
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);
    if (!names.includes(utilName)) names.push(utilName);
    const list = `export const {\n${names.map((n) => `  ${n}`).join(",\n")}\n} = theme.utils;`;
    next =
      next.slice(0, exportsMatch.index) +
      list +
      next.slice(exportsMatch.index + exportsMatch[0].length);
  }
  return next;
}

/**
 * `chamfer add util <name>`: an empty `scales.<name>` in tokens.json (values,
 * for Studio) and a util for it in theme.ts (code).
 */
export async function addScaleUtil(chamferDir: string, name: string) {
  const namespace = toNamespace(name);
  const utilName = toUtilName(namespace);
  if ((BUILT_IN_NAMESPACES as readonly string[]).includes(namespace)) {
    throw new Error(`"${namespace}" is a built-in namespace.`);
  }

  const tokensFile = path.resolve(chamferDir, "tokens.json");
  const themeFile = path.resolve(chamferDir, "theme.ts");
  const raw = JSON.parse(await readFile(tokensFile, "utf8")) as {
    scales?: Record<string, unknown>;
  };
  if (raw.scales?.[namespace]) throw new Error(`tokens.json already has scales.${namespace}.`);

  const themeSource = await readFile(themeFile, "utf8");
  if (new RegExp(`\\b${utilName}\\s*:`).test(themeSource)) {
    throw new Error(`theme.ts already defines ${utilName}.`);
  }
  const nextTheme = addUtilToThemeSource(themeSource, namespace);
  if (!nextTheme) {
    throw new Error(
      `Couldn't find \`export const theme = …;\` in theme.ts. Add this yourself:\n  .use({ utils: ({ vars }) => ({ ${utilName}: vars.${namespace} }) })`
    );
  }

  raw.scales = { ...raw.scales, [namespace]: {} };
  await writeFile(tokensFile, JSON.stringify(raw, null, 2) + "\n");
  await writeFile(themeFile, nextTheme);
  return { namespace, utilName };
}
