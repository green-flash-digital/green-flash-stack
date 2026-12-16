import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeRadius<T extends TokenMap = TokenMap> = (name: T["radius"]) => string;

/** `makeRadius("md")` → `var(--p-radius-md)` */
export const createMakeRadius =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeRadius =>
  (name) =>
    cssVar(name);

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeRadius("md")` → `var(--p-radius-md)`; tokens.json `radius` is px (9999 for a pill). */
export const radius: UtilDefinition<CSSVars, MakeRadius> = {
  name: "radius",
  toVars: ({ radius }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(radius)) vars[name] = `${px}px`;
    return vars;
  },
  toUtil: createMakeRadius
};
