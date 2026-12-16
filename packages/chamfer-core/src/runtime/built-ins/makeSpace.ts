import { createMakeSpace } from "../create.js";
import { defineUtil, type Config, type CSSVars } from "../define.js";
import { checkGrid } from "./grid.js";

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
  toUtil: createMakeSpace,
  check: ({ config }) =>
    "values" in config.space
      ? checkGrid(
          config,
          config.space.values.map((px, i) => [`space.values.${i}`, px])
        )
      : []
});
