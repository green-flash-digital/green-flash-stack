import type { Extension, None, Scale, Tokens } from "../theme.js";

/** `makeRem(24)` → `1.5rem`, using tokens.json's baseFontSize. */
export function rem<T extends Tokens & { base: Scale }>(): Extension<
  T,
  None,
  { makeRem: (px: number) => string }
> {
  return {
    utils: ({ tokens }) => {
      const baseFontSize = parseFloat(String(tokens.base["font-size"] ?? 16));
      return { makeRem: (px) => `${px / baseFontSize}rem` };
    }
  };
}
