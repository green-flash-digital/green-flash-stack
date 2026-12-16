import { createMakeLightDark } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const lightDark = defineUtil({
  name: "lightDark",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeLightDark
});
