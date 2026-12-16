import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeColor<T extends TokenMap = TokenMap> = (
  token: T["color"],
  options?: OpacityOptions
) => string;

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const createMakeColor =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeColor =>
  (token, options) =>
    withOpacity(cssVar(token), options?.opacity);

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const color: UtilDefinition<CSSVars, MakeColor> = {
  name: "color",
  /** The flat palette: `primary`, `primary-50` … `primary-900`. */
  toVars: async ({ color }) => {
    // Lazy: chroma-js only loads at build time, never in an app.
    const { createColorVariants } = await import("../../color/variants.js");
    const vars: CSSVars = {};
    const manifest = createColorVariants(color);
    for (const [name, variants] of Object.entries(manifest)) {
      for (const [variant, value] of Object.entries(variants)) {
        vars[variant === "base" ? name : `${name}-${variant}`] = value;
      }
    }
    return vars;
  },
  toUtil: createMakeColor
};
