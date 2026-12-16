import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakePx<_T extends TokenMap = TokenMap> = (value: number) => string;

/** `makePx(12)` → `12px` */
export const createMakePx =
  (_vars: CSSVars, _helpers: UtilHelpers): MakePx =>
  (value) =>
    `${value}px`;

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makePx(12)` → `12px` */
export const px: UtilDefinition<CSSVars, MakePx> = {
  name: "px",
  toVars: () => ({}),
  toUtil: createMakePx
};
