import { defineUtil, type TokenMap, type CSSVars } from "../define.js";

/** Each variant has a `<name>-letter-spacing` companion token; only `<name>` is a variant. */
type VariantOf<K> = K extends `${string}-letter-spacing` ? never : K & string;
export type MakeFontVariant<T extends TokenMap = TokenMap> = (
  variant: VariantOf<T["fontVariant"]>
) => string;

/**
 * `makeFontVariant("body")` → the `font` shorthand plus `letter-spacing`
 * (which the shorthand can't hold), as declarations for a CSS block.
 */
export const fontVariant = defineUtil({
  name: "fontVariant",
  toVars: ({ prefix, base, font }) => {
    const vars: CSSVars = {};
    for (const [name, v] of Object.entries(font.variant)) {
      vars[name] =
        `var(--${prefix}-font-weight-${v.family}-${v.weight}) ${v.size / base.fontSize}rem/${v.lineHeight} ` +
        `var(--${prefix}-font-family-${v.family})`;
      vars[`${name}-letter-spacing`] = `${v.letterSpacing}em`;
    }
    return vars;
  },
  toUtil:
    (_vars, { cssVar }) =>
    (variant: string) =>
      [`font: ${cssVar(variant)}`, `letter-spacing: ${cssVar(`${variant}-letter-spacing`)}`].join(
        ";\n  "
      )
});
