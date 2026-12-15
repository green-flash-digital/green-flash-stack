import type { Extension, None, Scale, Tokens } from "../theme.js";

/** Each variant has a `<name>-letter-spacing` companion token; only `<name>` is a variant. */
type VariantOf<K> = K extends `${string}-letter-spacing` ? never : K & string;

/**
 * `makeFontVariant("body")` → the `font` shorthand plus `letter-spacing`
 * (which the shorthand can't hold), as declarations for a CSS block.
 */
export function fontVariant<T extends Tokens & { fontVariant: Scale }>(): Extension<
  T,
  None,
  { makeFontVariant: (variant: VariantOf<keyof T["fontVariant"]>) => string }
> {
  return {
    utils: ({ vars }) => ({
      makeFontVariant: (variant) =>
        [
          `font: ${vars.fontVariant(variant)}`,
          `letter-spacing: ${vars.fontVariant(`${variant}-letter-spacing`)}`
        ].join(";\n  ")
    })
  };
}
