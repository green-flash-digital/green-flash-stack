import { type CSSVars, type CreateMake, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakePx = (value: number) => string;

/** `makePx(12)` → `12px` */
export const createMakePx: CreateMake<MakePx> = () => (value) => `${value}px`;

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makePx(12)` → `12px` */
export const px: UtilDefinition<CSSVars, MakePx> = {
  name: "px",
  toVars: () => ({}),
  toUtil: createMakePx
};
