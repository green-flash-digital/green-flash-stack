/**
 * `defineUtil`: one util, in one file.
 *
 *   toVars(config)                    build time: tokens.json → this util's CSS variables
 *   toUtil(vars, { config, cssVar })  → the util itself, which returns a string
 *
 * The build writes `_generated/make<Name>.ts`, which calls `toUtil` with the
 * vars written in, so nothing is computed when an app loads.
 */
import type { ChamferTokensFile } from "../schemas/schema.tokens-file.js";

/** tokens.json, validated, with every default filled in. */
export type Config = ChamferTokensFile;

/** A util's CSS variables: token name → CSS value. */
export type CSSVars = Record<string, string | number>;

/** A util: any arguments, always a string. */
export type Util = (...args: never[]) => string;

/** Token names by util name, as the build writes them in `_generated/tokens.ts`. */
export type TokenMap = Record<string, string>;

/** A problem `check` found. Errors stop the build; warnings are printed. */
export type UtilProblem = {
  level: "error" | "warning";
  message: string;
  /** Where in tokens.json, e.g. "size.button". */
  path?: string;
  /** Stable identifier, e.g. "off-grid". Defaults to "util-check". */
  code?: string;
};

/** `toUtil`'s second argument. */
export type UtilHelpers<V extends CSSVars = CSSVars> = {
  /** The whole tokens.json. */
  config: Config;
  /** tokens.json `prefix`. */
  prefix: string;
  /** `cssVar("sm")` → `var(--<prefix>-<name>-sm)`, for this util's own vars. */
  cssVar: (token: keyof V & string) => string;
};

export type UtilDefinition<V extends CSSVars, U extends Util> = {
  /**
   * camelCase. The util is `make<Name>`, its CSS variables are
   * `--<prefix>-<name in kebab-case>-*`, and its values are tokens.json
   * `custom.<name>`. Must match the file name (`utils/<name>.ts`).
   */
  name: string;
  /** Build time: the whole tokens.json → this util's CSS variables. May be async. */
  toVars: (config: Config) => V | Promise<V>;
  /** What `toVars` returned, then helpers → the util. The util must return a string. */
  toUtil: (vars: V, helpers: UtilHelpers<V>) => U;
  /**
   * Optional, build time: problems with the values. `all` has every util's
   * vars by name (`all.color`). Checks run once per theme and per color
   * mode: `config` and the vars are that theme's, in that `mode` (dark only
   * changes colors). The same problem found twice is reported once.
   */
  check?: (input: {
    config: Config;
    vars: V;
    all: Readonly<Record<string, CSSVars>>;
    mode: "light" | "dark";
  }) => UtilProblem[];
};

/** Any `defineUtil` result. */
export type AnyUtilDefinition = {
  name: string;
  toVars: (config: Config) => CSSVars | Promise<CSSVars>;
  toUtil: (vars: never, helpers: never) => Util;
  check?: (input: never) => UtilProblem[];
};

export function defineUtil<const V extends CSSVars, U extends Util>(
  definition: UtilDefinition<V, U>
): UtilDefinition<V, U> {
  return definition;
}

/** `dropShadow` → `drop-shadow` */
export const toKebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** `dropShadow` → `makeDropShadow` */
export const utilNameOf = (name: string) => `make${name.charAt(0).toUpperCase()}${name.slice(1)}`;

/** `--<prefix>-<name>-<token>` (the name without `var()`). */
export function cssVarName(prefix: string, name: string, token: string): string {
  return `--${prefix}-${toKebab(name)}-${token}`;
}
