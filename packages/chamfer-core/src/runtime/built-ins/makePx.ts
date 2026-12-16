import { defineUtil, type CSSVars, type TokenMap, type UtilHelpers } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakePx<_T extends TokenMap = TokenMap> = (value: number) => string;

/** `makePx(12)` → `12px` */
export const createMakePx =
  (_vars: CSSVars, _helpers: UtilHelpers): MakePx =>
  (value) =>
    `${value}px`;

// ---- at build time: the definition (tree-shaken out of apps) -----------------

/** `makePx(12)` → `12px` */
export const px = /* @__PURE__ */ defineUtil({
  name: "px",
  toVars: (): CSSVars => ({}),
  toUtil: createMakePx
});
