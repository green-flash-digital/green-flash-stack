import { type CSSVars, type CreateMake, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeRem = (px: number) => string;

/** `makeRem(24)` → `1.5rem` */
export const createMakeRem: CreateMake<MakeRem> = (vars) => {
  const fontSize = parseFloat(String(vars["font-size"]));
  return (px) => `${px / fontSize}rem`;
};

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeRem(24)` → `1.5rem`. Owns `base`: the root font size and the grid. */
export const rem: UtilDefinition<CSSVars, MakeRem> = {
  name: "base",
  toVars: ({ base }) => ({ "font-size": `${base.fontSize}px`, grid: `${base.grid}px` }),
  toUtil: createMakeRem
};
