import { createMakeLayer } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** Room between layers for z-indexes inside one (a card's own 1, 2, 3). */
export const LAYER_STEP = 100;

/**
 * `makeLayer("modal")` → `var(--p-layer-modal)`, a z-index. tokens.json
 * `layer` lists the layers lowest first; only the order is yours, so two
 * layers can't tie and nobody reaches for 9999.
 */
export const layer = defineUtil({
  name: "layer",
  toVars: ({ layer }) => {
    const vars: CSSVars = {};
    layer.forEach((name, i) => {
      vars[name] = String((i + 1) * LAYER_STEP);
    });
    return vars;
  },
  toUtil: createMakeLayer
});
