import { defineUtil, type CSSVars, type TokenMap } from "../define.js";

export type MakeRadius<T extends TokenMap = TokenMap> = (name: T["radius"]) => string;

/** `makeRadius("md")` → `var(--p-radius-md)`; tokens.json `radius` is px (9999 for a pill). */
export const radius = defineUtil({
  name: "radius",
  toVars: ({ radius }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(radius)) vars[name] = `${px}px`;
    return vars;
  },
  toUtil:
    (_vars, { cssVar }): MakeRadius =>
    (name) =>
      cssVar(name)
});
