/**
 * Themes: each one is the top-level values with its overrides laid on top,
 * in light and in dark mode. Pure (compile runs in browsers too).
 *
 * Dark mode is built in four layers, each overriding the one before:
 *   base → base `dark` → theme → theme `dark`
 * so a theme that changes a color without a dark override uses it in both modes.
 */
import type { Config } from "../runtime/index.js";
import { TokensFileSchema } from "../schemas/schema.tokens-file.js";
import type { Diagnostic } from "./types.js";

export const DEFAULT_THEME = "default";

/** One theme, resolved: the config each mode's `toVars` runs on. */
export type ResolvedTheme = {
  name: string;
  /** Where its values live in tokens.json: "" for the default, "themes.glass." for a theme. */
  pathPrefix: string;
  light: Config;
  dark: Config;
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Keys that can't appear together (a schema union): an override that sets
 * one replaces the other, so `{ hex }` over `{ hue, variants }` keeps
 * `variants` and drops `hue`.
 */
export const EXCLUSIVE_KEYS: readonly [string, string][] = [
  ["hue", "hex"],
  ["steps", "values"]
];

/** Objects merge key by key; anything else (arrays included) is replaced. */
export function deepMerge(base: unknown, override: unknown): unknown {
  if (!isObject(base) || !isObject(override)) return override === undefined ? base : override;
  const merged: Json = { ...base };
  for (const [a, b] of EXCLUSIVE_KEYS) {
    if (a in override) delete merged[b];
    if (b in override) delete merged[a];
  }
  for (const [key, value] of Object.entries(override)) {
    merged[key] = key in merged ? deepMerge(merged[key], value) : value;
  }
  return merged;
}

/** Validates a merged config with the full schema; issues are reported under `pathPrefix`. */
function parse(merged: unknown, pathPrefix: string, diagnostics: Diagnostic[]): Config | undefined {
  const parsed = TokensFileSchema.safeParse(merged);
  if (parsed.success) {
    const { $schema: _schema, ...config } = parsed.data;
    return config;
  }
  for (const issue of parsed.error.issues) {
    diagnostics.push({
      level: "error",
      code: "theme-invalid",
      message: issue.message,
      path: pathPrefix + issue.path.join(".")
    });
  }
  return undefined;
}

/**
 * Every theme, the default first. A theme whose merged values don't validate
 * is left out (with diagnostics); the others still resolve.
 */
export function resolveThemes(config: Config, diagnostics: Diagnostic[]): ResolvedTheme[] {
  const { themes, dark: baseDark, ...base } = config;
  const withDark = (values: unknown, dark: { color?: unknown } | undefined) =>
    dark?.color === undefined ? values : deepMerge(values, { color: dark.color });

  const resolved: ResolvedTheme[] = [];
  const defaultDark = baseDark ? parse(withDark(base, baseDark), "dark.", diagnostics) : config;
  if (defaultDark) {
    resolved.push({ name: DEFAULT_THEME, pathPrefix: "", light: config, dark: defaultDark });
  }

  for (const [name, { dark, ...overrides }] of Object.entries(themes)) {
    const pathPrefix = `themes.${name}.`;
    const light = parse(deepMerge(base, overrides), pathPrefix, diagnostics);
    // Dark only adds colors: a theme that's already invalid would repeat its errors.
    if (!light) continue;
    const darkValues = deepMerge(withDark(base, baseDark), overrides);
    const darkConfig = parse(withDark(darkValues, dark), `${pathPrefix}dark.`, diagnostics);
    if (darkConfig) resolved.push({ name, pathPrefix, light, dark: darkConfig });
  }
  return resolved;
}
