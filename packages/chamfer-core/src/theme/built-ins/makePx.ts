import type { Extension, None, Tokens } from "../theme.js";

/** `makePx(12)` → `12px` */
export function px<T extends Tokens>(): Extension<T, None, { makePx: (value: number) => string }> {
  return { utils: () => ({ makePx: (value) => `${value}px` }) };
}
