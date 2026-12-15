/**
 * The theme API: `@chamfer-css/core/theme`. Runtime-safe (no Node, no zod,
 * no chroma), so apps, workers and SSR can all import it.
 *
 *   createTheme(tokens)            typed tokens + the built-in utils
 *     .use({ tokens?, utils? })    add tokens and/or utils; each sees all tokens so far
 *
 * Types come straight from the token objects. Nothing is generated except
 * the resolved token data itself (`_generated/tokens.ts`, written by the build).
 */
import { builtIns } from "./built-ins/index.js";

/** An empty object type: no tokens added, no utils added. */
export type None = Record<never, never>;

export type Scale = Record<string, string | number>;
export type Tokens = Record<string, Scale>;

/** Per namespace: token name → `var(--<prefix>-<namespace>-<token>)` */
export type Vars<T extends Tokens> = {
  [NS in keyof T]: (token: keyof T[NS] & (string | number)) => string;
};

/** What a util receives. Utils are pure functions of this. */
export type UtilInput<T extends Tokens> = { tokens: T; vars: Vars<T> };

/**
 * `tokens` adds namespaces. A namespace the theme already has wins, so a
 * shared util's tokens are DEFAULTS: define the same namespace in
 * tokens.json `scales` (Studio) to replace them.
 */
export type Extension<T extends Tokens, X extends Tokens, U> = {
  tokens?: X;
  utils?: (input: UtilInput<T & Omit<X, keyof T>>) => U;
};

export type Theme<T extends Tokens, U> = {
  prefix: string;
  tokens: T;
  vars: Vars<T>;
  utils: U;
  use<const X extends Tokens = None, V = None>(
    ext: Extension<T, X, V>
  ): Theme<T & Omit<X, keyof T>, U & V>;
};

/** camelCase namespace → kebab-case in CSS (`focusRing` → `--x-focus-ring-*`). */
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function cssVar(prefix: string, namespace: string, token: string | number): string {
  return `var(--${prefix}-${kebab(namespace)}-${token})`;
}

function varsFor<T extends Tokens>(prefix: string, tokens: T): Vars<T> {
  const vars: Record<string, (token: string | number) => string> = {};
  for (const ns of Object.keys(tokens)) vars[ns] = (token) => cssVar(prefix, ns, token);
  return vars as Vars<T>;
}

function build<T extends Tokens, U>(prefix: string, tokens: T, utils: U): Theme<T, U> {
  return {
    prefix,
    tokens,
    vars: varsFor(prefix, tokens),
    utils,
    use(ext) {
      // existing namespaces win (shared-util tokens are defaults); new ones go last
      const merged = { ...tokens } as Tokens;
      for (const [ns, scale] of Object.entries(ext.tokens ?? {})) merged[ns] ??= scale;
      const added = ext.utils?.({
        tokens: merged as never,
        vars: varsFor(prefix, merged) as never
      });
      for (const name of Object.keys(added ?? {})) {
        if (name in (utils as object)) throw new Error(`Two utils are named "${name}".`);
      }
      return build(prefix, merged as never, { ...utils, ...added } as never);
    }
  };
}

/** Namespaces the build fills from tokens.json's own sections, in CSS order. */
export const BUILT_IN_NAMESPACES = [
  "base",
  "color",
  "semantic",
  "space",
  "size",
  "breakpoint",
  "fontFamily",
  "fontWeight",
  "fontVariant",
  "custom"
] as const;
export type BuiltInNamespace = (typeof BUILT_IN_NAMESPACES)[number];

/** The namespaces built-in utils read. */
export type BuiltInTokens = { [NS in BuiltInNamespace]: Scale };

/** `T`, plus an empty namespace for each built-in one it lacks. */
export type WithBuiltIns<T extends Tokens> = {
  [NS in BuiltInNamespace]: NS extends keyof T ? T[NS] : None;
} & Omit<T, BuiltInNamespace>;

/**
 * Takes the resolved tokens (`_generated/tokens.ts`) and applies the built-in
 * utils. Hand-written token sets can leave built-in namespaces out: they're
 * empty, so their utils accept no token names.
 */
export function createTheme<const T extends Tokens>(resolved: { prefix: string; tokens: T }) {
  const tokens = { ...resolved.tokens } as Tokens;
  for (const ns of BUILT_IN_NAMESPACES) tokens[ns] ??= {};
  return builtIns(build<WithBuiltIns<T>, None>(resolved.prefix, tokens as WithBuiltIns<T>, {}));
}

/** What the CLI does with a theme: write CSS. Pure. */
export function toCss(theme: Theme<Tokens, unknown>): string {
  const lines: string[] = [];
  for (const [ns, scale] of Object.entries(theme.tokens)) {
    for (const [token, value] of Object.entries(scale)) {
      lines.push(`  --${theme.prefix}-${kebab(ns)}-${token}: ${value};`);
    }
  }
  return `:root {\n${lines.join("\n")}\n}\n`;
}
