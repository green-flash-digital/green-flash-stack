import { defineUtil, type TokenMap } from "../define.js";

export type MakeRem<_T extends TokenMap = TokenMap> = (px: number) => string;

/** `makeRem(24)` → `1.5rem`. Owns `base`: the root font size and the grid. */
export const rem = defineUtil({
  name: "base",
  toVars: ({ base }) => ({ "font-size": `${base.fontSize}px`, grid: `${base.grid}px` }),
  toUtil:
    (_vars, { config }) =>
    (px: number) =>
      `${px / config.base.fontSize}rem`
});
