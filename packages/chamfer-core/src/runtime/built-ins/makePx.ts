import { createMakePx } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makePx(12)` → `12px` */
export const px = defineUtil({
  name: "px",
  toVars: (): CSSVars => ({}),
  toUtil: createMakePx
});
