import { defineUtil, type TokenMap, type Config, type CSSVars } from "../define.js";
import { checkGrid } from "./grid.js";

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;
export type MakeSpace<T extends TokenMap = TokenMap> = (
  px: StepOf<T["space"]>,
  options?: { unit?: "px" | "rem" }
) => string;

const stepsOf = ({ base, space }: Config) =>
  "values" in space
    ? space.values
    : Array.from({ length: space.steps }, (_, i) => base.grid * (i + 1));

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export const space = defineUtil({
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
  toUtil:
    (_vars, { cssVar }) =>
    (px: number, options?: { unit?: "px" | "rem" }) =>
      cssVar(`${px}-${options?.unit ?? "rem"}`),
  check: ({ config }) =>
    "values" in config.space
      ? checkGrid(
          config,
          config.space.values.map((px, i) => [`space.values.${i}`, px])
        )
      : []
});
