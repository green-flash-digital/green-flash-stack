import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** Each variant has a `<name>-letter-spacing` companion token; only `<name>` is a variant. */
type VariantOf<K> = K extends `${string}-letter-spacing` ? never : K & string;

/**
 * `makeFontVariant("body")` → the `font` shorthand plus `letter-spacing`
 * (which the shorthand can't hold), as declarations for a CSS block.
 */
export const fontVariant = defineBuiltIn({
  namespace: "fontVariant",
  tokens: ({ config }) => {
    const prefix = config.runtime.prefix;
    const { baseFontSize } = config.sizeAndSpace;
    const tokens: Scale = {};
    for (const [name, variant] of Object.entries(config.font.variants)) {
      const weight = `${variant.familyToken}-${variant.weight.split("-")[0]}`;
      tokens[name] =
        `var(--${prefix}-font-weight-${weight}) ${variant.size / baseFontSize}rem/${variant.lineHeight} ` +
        `var(--${prefix}-font-family-${variant.familyToken})`;
      tokens[`${name}-letter-spacing`] = `${variant.letterSpacing}em`;
    }
    return tokens;
  },
  util: <T extends Tokens & { fontVariant: Scale }>(): Extension<
    T,
    None,
    { makeFontVariant: (variant: VariantOf<keyof T["fontVariant"]>) => string }
  > => ({
    utils: ({ vars }) => ({
      makeFontVariant: (variant) =>
        [
          `font: ${vars.fontVariant(variant)}`,
          `letter-spacing: ${vars.fontVariant(`${variant}-letter-spacing`)}`
        ].join(";\n  ")
    })
  })
});
