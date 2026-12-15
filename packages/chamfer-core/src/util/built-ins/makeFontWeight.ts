import { FONT_WEIGHTS } from "../../schemas/schema.tokens-file.js";
import { defineUtil, type TokenMap, type CSSVars } from "../define.js";

export type MakeFontWeight<T extends TokenMap = TokenMap> = (weight: T["fontWeight"]) => string;

/** `makeFontWeight("source-sans-3-bold")` */
export const fontWeight = defineUtil({
  name: "fontWeight",
  /** One token per loaded weight: `<family>-<weight>: 700`. */
  toVars: ({ font }) => {
    const vars: CSSVars = {};
    for (const [family, def] of Object.entries(font.family)) {
      for (const weight of def.weights) vars[`${family}-${weight}`] = FONT_WEIGHTS[weight];
    }
    return vars;
  },
  toUtil: (_vars, { cssVar }): MakeFontWeight => cssVar
});
