import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeRem<_T extends TokenMap = TokenMap> = (px: number) => string;

/** `makeRem(24)` → `1.5rem` */
export const createMakeRem =
  (_vars: CSSVars, { config }: UtilHelpers): MakeRem =>
  (px) =>
    `${px / config.base.fontSize}rem`;

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeRem(24)` → `1.5rem`. Owns `base`: the root font size and the grid. */
export const rem: UtilDefinition<CSSVars, MakeRem> = {
  name: "base",
  toVars: ({ base }) => ({ "font-size": `${base.fontSize}px`, grid: `${base.grid}px` }),
  toUtil: createMakeRem
};
