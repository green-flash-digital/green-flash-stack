import { defineUtil, type TokenMap, type CSSVars } from "../define.js";
import { FONT_WEIGHTS, type FontWeightName } from "./fontWeights.js";

export type MakeFontWeight<T extends TokenMap = TokenMap> = (weight: T["fontWeight"]) => string;

/**
 * `makeFontWeight("bold")`: any weight some font is loaded in. Which font a
 * weight goes with is checked where both are known, in text styles.
 */
export const fontWeight = defineUtil({
  name: "fontWeight",
  toVars: ({ font }) => {
    const loaded = new Set<FontWeightName>(Object.values(font).flatMap((f) => f.weights));
    const vars: CSSVars = {};
    for (const weight of (Object.keys(FONT_WEIGHTS) as FontWeightName[]).filter((w) =>
      loaded.has(w)
    )) {
      vars[weight] = FONT_WEIGHTS[weight];
    }
    return vars;
  },
  toUtil: (_vars, { cssVar }): MakeFontWeight => cssVar
});
