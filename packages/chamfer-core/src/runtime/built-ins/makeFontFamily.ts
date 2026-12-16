import { FONT_FALLBACKS } from "../../schemas/schema.tokens-file.js";
import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeFontFamily<T extends TokenMap = TokenMap> = (font: T["fontFamily"]) => string;

/** `makeFontFamily("sans")`: the font's typeface, then its fallback stack. */
export const createMakeFontFamily = (_vars: CSSVars, { cssVar }: UtilHelpers): MakeFontFamily =>
  cssVar;

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeFontFamily("sans")`: the font's typeface, then its fallback stack. */
export const fontFamily: UtilDefinition<CSSVars, MakeFontFamily> = {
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
};
