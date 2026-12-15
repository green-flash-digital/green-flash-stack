/**
 * The palette as the live build made it: each palette color with its
 * variants, valued for one theme and mode, ready for contrast checks.
 */
import { cssVarName } from "@chamfer-css/core/runtime";

import { varsForTheme } from "../css-vars";
import type { TokensDraft } from "../studio.compile";
import type { ColorMode } from "../studio.context";

export type Swatch = {
  /** The color token, e.g. "primary-500". */
  token: string;
  /** What follows the color's name ("500"), or "" for the color itself. */
  variant: string;
  /** The CSS variable, e.g. "--acme-color-primary-500". */
  cssVar: string;
  /** Its value in the selected theme and mode, e.g. "oklch(0.7 0.1 210)". */
  value: string;
};

export type PaletteColor = { name: string; base: Swatch | undefined; variants: Swatch[] };

/** `light-dark(a, b)` → a or b for the mode; anything else as is. */
export function valueInMode(value: string, mode: ColorMode): string {
  const trimmed = value.trim();
  if (!trimmed.startsWith("light-dark(") || !trimmed.endsWith(")")) return trimmed;
  const inner = trimmed.slice("light-dark(".length, -1);
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === "(") depth++;
    else if (inner[i] === ")") depth--;
    else if (inner[i] === "," && depth === 0) {
      return (mode === "light" ? inner.slice(0, i) : inner.slice(i + 1)).trim();
    }
  }
  return trimmed;
}

/** Every color token with its value, in build order. */
export function colorTokens(
  rootCss: string,
  prefix: string,
  theme: string,
  mode: ColorMode
): Swatch[] {
  const start = cssVarName(prefix, "color", "");
  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(start))
    .map(({ name, value }) => ({
      token: name.slice(start.length),
      variant: "",
      cssVar: name,
      value: valueInMode(value, mode)
    }));
}

/**
 * Tokens grouped under the palette color they come from. A token belongs to
 * the longest palette name it equals or starts with (`neutral-light` is its
 * own color, not a variant of `neutral`, when both exist).
 */
export function paletteColors(draft: TokensDraft, tokens: Swatch[]): PaletteColor[] {
  const names = Object.keys(draft.color?.palette ?? {});
  const byLength = [...names].sort((a, b) => b.length - a.length);
  const groups = new Map<string, PaletteColor>(
    names.map((name) => [name, { name, base: undefined, variants: [] }])
  );
  for (const swatch of tokens) {
    const owner = byLength.find(
      (name) => swatch.token === name || swatch.token.startsWith(`${name}-`)
    );
    if (!owner) continue;
    const group = groups.get(owner)!;
    if (swatch.token === owner) group.base = swatch;
    else group.variants.push({ ...swatch, variant: swatch.token.slice(owner.length + 1) });
  }
  return [...groups.values()];
}
