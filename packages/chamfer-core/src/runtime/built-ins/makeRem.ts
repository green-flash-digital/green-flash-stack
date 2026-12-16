import { defineUtil, type CSSVars, type TokenMap, type UtilHelpers } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeRem<_T extends TokenMap = TokenMap> = (px: number) => string;

/** `makeRem(24)` → `1.5rem` */
export const createMakeRem =
  (_vars: CSSVars, { config }: UtilHelpers): MakeRem =>
  (px) =>
    `${px / config.base.fontSize}rem`;

// ---- at build time: the definition (tree-shaken out of apps) -----------------

/** `makeRem(24)` → `1.5rem`. Owns `base`: the root font size and the grid. */
export const rem = /* @__PURE__ */ defineUtil({
  name: "base",
  toVars: ({ base }): CSSVars => ({ "font-size": `${base.fontSize}px`, grid: `${base.grid}px` }),
  toUtil: createMakeRem
});
