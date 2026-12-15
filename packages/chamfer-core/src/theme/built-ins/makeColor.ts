import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const color = defineBuiltIn({
  namespace: "color",
  /** The flat manifest: `primary`, `primary-50` … `primary-900`. */
  tokens: async ({ config }) => {
    // Lazy: chroma-js only loads at build time, never in an app.
    const { createColorVariants } = await import("../../utils/util.color-variants.js");
    const color: Scale = {};
    for (const [name, variants] of Object.entries(createColorVariants(config.color))) {
      for (const [variant, value] of Object.entries(variants)) {
        color[variant === "base" ? name : `${name}-${variant}`] = value;
      }
    }
    return color;
  },
  util: <T extends Tokens & { color: Scale }>(): Extension<
    T,
    None,
    { makeColor: (token: keyof T["color"] & string, options?: OpacityOptions) => string }
  > => ({
    utils: ({ vars }) => ({
      makeColor: (token, options) => withOpacity(vars.color(token), options?.opacity)
    })
  })
});
