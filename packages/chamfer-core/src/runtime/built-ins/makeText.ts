import { letterSpacingEm } from "../../schemas/schema.tokens-file.js";
import { createMakeText } from "../create.js";
import { cssVarName, defineUtil, type CSSVars } from "../define.js";

/**
 * `makeText("heading")` → the `font` shorthand (weight, size/line height,
 * family) plus `letter-spacing`, which the shorthand can't hold, as
 * declarations for a CSS block.
 */
export const text = defineUtil({
  name: "text",
  toVars: ({ prefix, base, text }) => {
    const vars: CSSVars = {};
    for (const [name, t] of Object.entries(text)) {
      vars[name] =
        `var(${cssVarName(prefix, "fontWeight", t.weight)}) ${t.size / base.fontSize}rem/${t.lineHeight} ` +
        `var(${cssVarName(prefix, "fontFamily", t.font)})`;
      vars[`${name}-letter-spacing`] = `${letterSpacingEm(t.letterSpacing)}em`;
    }
    return vars;
  },
  toUtil: createMakeText
});
