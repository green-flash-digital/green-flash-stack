import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makeFontWeight("source-sans-3-bold")` */
export const fontWeight = defineBuiltIn({
  namespace: "fontWeight",
  /** One token per family style: "bold-700" → `<family>-bold: 700`. */
  tokens: ({ config }) => {
    const tokens: Scale = {};
    for (const [family, def] of Object.entries(config.font.families)) {
      for (const style of def.styles) {
        const [weightName, weight] = style.split("-");
        tokens[`${family}-${weightName}`] = parseInt(weight, 10);
      }
    }
    return tokens;
  },
  util: <T extends Tokens & { fontWeight: Scale }>(): Extension<
    T,
    None,
    { makeFontWeight: (weight: keyof T["fontWeight"] & string) => string }
  > => ({ utils: ({ vars }) => ({ makeFontWeight: vars.fontWeight }) })
});
