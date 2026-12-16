import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeLayer<T extends TokenMap = TokenMap> = (name: T["layer"]) => string;

/** `makeLayer("modal")` → `var(--p-layer-modal)`, a z-index. */
export const createMakeLayer =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeLayer =>
  (name) =>
    cssVar(name);

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** Room between layers for z-indexes inside one (a card's own 1, 2, 3). */
export const LAYER_STEP = 100;

/**
 * `makeLayer("modal")` → `var(--p-layer-modal)`, a z-index. tokens.json
 * `layer` lists the layers lowest first; only the order is yours, so two
 * layers can't tie and nobody reaches for 9999.
 */
export const layer: UtilDefinition<CSSVars, MakeLayer> = {
  name: "layer",
  toVars: ({ layer }) => {
    const vars: CSSVars = {};
    layer.forEach((name, i) => {
      vars[name] = String((i + 1) * LAYER_STEP);
    });
    return vars;
  },
  toUtil: createMakeLayer
};
