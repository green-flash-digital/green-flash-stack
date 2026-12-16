import { createMakeRadius } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/** `makeRadius("md")` → `var(--p-radius-md)`; tokens.json `radius` is px (9999 for a pill). */
export const radius = defineUtil({
  name: "radius",
  toVars: ({ radius }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(radius)) vars[name] = `${px}px`;
    return vars;
  },
  toUtil: createMakeRadius
});
