import { createMakeResponsive } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)` */
export const responsive = defineUtil({
  name: "breakpoint",
  toVars: ({ breakpoint }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(breakpoint)) vars[name] = `${px}px`;
    return vars;
  },
  // Media queries can't use var(), so this reads the values themselves.
  toUtil: createMakeResponsive
});
