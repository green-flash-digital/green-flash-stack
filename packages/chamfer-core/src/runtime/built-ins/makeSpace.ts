import {
  type Config,
  type CSSVars,
  type TokenMap,
  type UtilHelpers,
  type UtilDefinition
} from "../define.js";
import { checkGrid } from "./grid.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;
export type MakeSpace<T extends TokenMap = TokenMap> = (
  px: StepOf<T["space"]>,
  options?: { unit?: "px" | "rem" }
) => string;

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export const createMakeSpace =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeSpace =>
  (px, options) =>
    cssVar(`${px}-${options?.unit ?? "rem"}`);

// ---- at build time: the definition (a plain object, so apps drop it) ---------

const stepsOf = ({ base, space }: Config) =>
  "values" in space
    ? space.values
    : Array.from({ length: space.steps }, (_, i) => base.grid * (i + 1));

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export const space: UtilDefinition<CSSVars, MakeSpace> = {
  name: "space",
  /** Grid steps (or exact values), each as px and rem. */
  toVars: (config) => {
    const vars: CSSVars = {};
    for (const px of stepsOf(config)) {
      vars[`${px}-px`] = `${px}px`;
      vars[`${px}-rem`] = `${px / config.base.fontSize}rem`;
    }
    return vars;
  },
  toUtil: createMakeSpace,
  check: ({ config }) =>
    "values" in config.space
      ? checkGrid(
          config,
          config.space.values.map((px, i) => [`space.values.${i}`, px])
        )
      : []
};
