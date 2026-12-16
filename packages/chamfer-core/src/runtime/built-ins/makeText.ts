import { letterSpacingEm } from "../../schemas/schema.tokens-file.js";
import {
  cssVarName,
  defineUtil,
  type CSSVars,
  type TokenMap,
  type UtilHelpers
} from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

/** Each style has a `<name>-letter-spacing` companion token; only `<name>` is a style. */
type StyleOf<K> = K extends `${string}-letter-spacing` ? never : K & string;
export type MakeText<T extends TokenMap = TokenMap> = (style: StyleOf<T["text"]>) => string;

/**
 * `makeText("heading")` → the `font` shorthand plus `letter-spacing`, which
 * the shorthand can't hold, as declarations for a CSS block.
 */
export const createMakeText =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeText =>
  (style) =>
    [`font: ${cssVar(style)}`, `letter-spacing: ${cssVar(`${style}-letter-spacing`)}`].join(
      ";\n  "
    );

// ---- at build time: the definition (tree-shaken out of apps) -----------------

/**
 * `makeText("heading")` → the `font` shorthand (weight, size/line height,
 * family) plus `letter-spacing`, which the shorthand can't hold, as
 * declarations for a CSS block.
 */
export const text = /* @__PURE__ */ defineUtil({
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
