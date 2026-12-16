import { createMakeRem } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeRem(24)` → `1.5rem`. Owns `base`: the root font size and the grid. */
export const rem = defineUtil({
  name: "base",
  toVars: ({ base }): CSSVars => ({ "font-size": `${base.fontSize}px`, grid: `${base.grid}px` }),
  toUtil: createMakeRem
});
