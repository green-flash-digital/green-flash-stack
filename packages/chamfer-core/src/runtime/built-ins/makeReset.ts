import { createMakeReset } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeReset("button")`: CSS that strips an element's browser defaults. */
export const reset = defineUtil({
  name: "reset",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeReset
});
