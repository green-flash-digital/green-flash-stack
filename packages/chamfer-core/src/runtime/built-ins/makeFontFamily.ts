import { defineUtil, type TokenMap, type CSSVars } from "../define.js";

export type MakeFontFamily<T extends TokenMap = TokenMap> = (family: T["fontFamily"]) => string;

/** `makeFontFamily("source-sans-3")` */
export const fontFamily = defineUtil({
  name: "fontFamily",
  toVars: ({ font }) => {
    const vars: CSSVars = {};
    for (const [family, def] of Object.entries(font.family)) {
      vars[family] = `"${def.name}", ${def.fallback}`;
    }
    return vars;
  },
  toUtil: (_vars, { cssVar }): MakeFontFamily => cssVar
});
