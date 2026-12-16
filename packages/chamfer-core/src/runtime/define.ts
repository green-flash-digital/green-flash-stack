/**
 * `defineUtil`: one util, in one file.
 *
 *   toVars(config)                  build time: tokens.json → this util's CSS variables
 *   toData(config)                  optional, build time: tokens.json → data the util needs
 *   toUtil(vars, { cssVar, data })  → the util itself, which returns a string
 *
 * The build writes `_generated/make<Name>.ts`, which calls `toUtil` with the
 * vars (and data) written in, so nothing is computed when an app loads.
 * tokens.json itself never reaches an app: only each util's vars and data.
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

/** What `toData` may return: plain JSON, since the build writes it into the app. */
export type UtilData =
  | string
  | number
  | boolean
  | null
  | readonly UtilData[]
  | { readonly [key: string]: UtilData };

/** `toUtil`'s second argument. `data` is there only when the definition has `toData`. */
export type UtilHelpers<V extends CSSVars = CSSVars, D extends UtilData | undefined = undefined> = {
  /** tokens.json `prefix`. */
  prefix: string;
  /** `cssVar("sm")` → `var(--<prefix>-<name>-sm)`, for this util's own vars. */
  cssVar: (token: keyof V & string) => string;
} & ([D] extends [undefined] ? { data?: undefined } : { /** What `toData` returned. */ data: D });

/**
 * What `toUtil` is: vars and helpers → the util. Annotate a factory with it
 * and its arguments are typed for you:
 * `const createMakeRem: CreateMake<MakeRem> = (vars) => (px) => …`, or, with
 * data, `CreateMake<MakeContainerQuery, CSSVars, ContainerData>`.
 */
export type CreateMake<
  U extends Util,
  V extends CSSVars = CSSVars,
  D extends UtilData | undefined = undefined
> = (vars: V, helpers: UtilHelpers<V, D>) => U;

type UtilDefinitionBase<V extends CSSVars, U extends Util, D extends UtilData | undefined> = {
  /**
   * camelCase. The util is `make<Name>`, its CSS variables are
   * `--<prefix>-<name in kebab-case>-*`, and its values are tokens.json
   * `custom.<name>`. Must match the file name (`utils/<name>.ts`).
   */
  name: string;
  /** Build time: the whole tokens.json → this util's CSS variables. May be async. */
  toVars: (config: Config) => V | Promise<V>;
  /** What `toVars` returned, then helpers → the util. The util must return a string. */
  toUtil: CreateMake<U, V, D>;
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

/** Build time: the whole tokens.json → data `toUtil` gets as `data`. May be async. */
type ToData<D> = (config: Config) => D | Promise<D>;

/**
 * One util. `D` is the type of `toData`'s result: give it and `toData` is
 * required; leave it out and there's no `toData` and no `data`. Unlike vars,
 * data isn't CSS: it's for what CSS variables can't do, like the pixel
 * widths a container query needs. All of it is written into the app, so
 * return only what `toUtil` reads.
 */
export type UtilDefinition<
  V extends CSSVars,
  U extends Util,
  D extends UtilData | undefined = undefined
> = UtilDefinitionBase<V, U, D> &
  ([D] extends [undefined] ? { toData?: undefined } : { toData: ToData<D> });

/** Any `defineUtil` result. */
export type AnyUtilDefinition = {
  name: string;
  toVars: (config: Config) => CSSVars | Promise<CSSVars>;
  toUtil: (vars: never, helpers: never) => Util;
  toData?: (config: Config) => unknown;
  check?: (input: never) => UtilProblem[];
};

export function defineUtil<const V extends CSSVars, U extends Util, D extends UtilData>(
  definition: UtilDefinitionBase<V, U, D> & { toData: ToData<D> }
): UtilDefinition<V, U, D>;
export function defineUtil<const V extends CSSVars, U extends Util>(
  definition: UtilDefinition<V, U>
): UtilDefinition<V, U>;
export function defineUtil(definition: unknown): unknown {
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
