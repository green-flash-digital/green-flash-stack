import type { Extension, None, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makePx(12)` → `12px` */
export const px = defineBuiltIn({
  util: <T extends Tokens>(): Extension<T, None, { makePx: (value: number) => string }> => ({
    utils: () => ({ makePx: (value) => `${value}px` })
  })
});
