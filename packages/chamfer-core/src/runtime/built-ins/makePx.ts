import { defineUtil, type TokenMap } from "../define.js";

export type MakePx<_T extends TokenMap = TokenMap> = (value: number) => string;

/** `makePx(12)` → `12px` */
export const px = defineUtil({
  name: "px",
  toVars: () => ({}),
  toUtil: () => (value: number) => `${value}px`
});
