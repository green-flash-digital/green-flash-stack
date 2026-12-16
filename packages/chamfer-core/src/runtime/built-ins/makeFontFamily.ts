import { FONT_FALLBACKS } from "../../schemas/schema.tokens-file.js";
import { createMakeFontFamily } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeFontFamily("sans")`: the font's typeface, then its fallback stack. */
export const fontFamily = defineUtil({
  name: "fontFamily",
  toVars: ({ font }) => {
    const vars: CSSVars = {};
    for (const [role, { name, fallback }] of Object.entries(font)) {
      const stack = FONT_FALLBACKS[fallback as keyof typeof FONT_FALLBACKS] ?? fallback;
      vars[role] = `"${name}", ${stack}`;
    }
    return vars;
  },
  toUtil: createMakeFontFamily
});
