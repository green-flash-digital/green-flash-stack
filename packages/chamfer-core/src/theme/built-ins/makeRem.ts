import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makeRem(24)` → `1.5rem`. Owns `base`: the base font size and baseline grid. */
export const rem = defineBuiltIn({
  namespace: "base",
  tokens: ({ config }) => ({
    "font-size": `${config.sizeAndSpace.baseFontSize}px`,
    "baseline-grid": `${config.sizeAndSpace.baselineGrid}px`
  }),
  util: <T extends Tokens & { base: Scale }>(): Extension<
    T,
    None,
    { makeRem: (px: number) => string }
  > => ({
    utils: ({ tokens }) => {
      const baseFontSize = parseFloat(String(tokens.base["font-size"] ?? 16));
      return { makeRem: (px) => `${px / baseFontSize}rem` };
    }
  })
});
