import { createMakeColor } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const color = defineUtil({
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
});
