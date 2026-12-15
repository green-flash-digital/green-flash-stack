import { defineUtil, type TokenMap, type CSSVars } from "../define.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

export type MakeColor<T extends TokenMap = TokenMap> = (
  token: T["color"],
  options?: OpacityOptions
) => string;

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const color = defineUtil({
  name: "color",
  /** The flat palette: `primary`, `primary-50` … `primary-900`. */
  toVars: async ({ color }) => {
    // Lazy: chroma-js only loads at build time, never in an app.
    const { createColorVariants } = await import("../../utils/util.color-variants.js");
    const vars: CSSVars = {};
    const manifest = createColorVariants({ vibe: color.vibe, colors: color.palette });
    for (const [name, variants] of Object.entries(manifest)) {
      for (const [variant, value] of Object.entries(variants)) {
        vars[variant === "base" ? name : `${name}-${variant}`] = value;
      }
    }
    return vars;
  },
  toUtil:
    (_vars, { cssVar }): MakeColor =>
    (token, options) =>
      withOpacity(cssVar(token), options?.opacity)
});
