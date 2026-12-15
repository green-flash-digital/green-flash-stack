import { letterSpacingEm } from "../../schemas/schema.tokens-file.js";
import { cssVarName, defineUtil, type TokenMap, type CSSVars } from "../define.js";

/** Each style has a `<name>-letter-spacing` companion token; only `<name>` is a style. */
type StyleOf<K> = K extends `${string}-letter-spacing` ? never : K & string;
export type MakeText<T extends TokenMap = TokenMap> = (style: StyleOf<T["text"]>) => string;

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
  toUtil:
    (_vars, { cssVar }) =>
    (style: string) =>
      [`font: ${cssVar(style)}`, `letter-spacing: ${cssVar(`${style}-letter-spacing`)}`].join(
        ";\n  "
      )
});
