import { createMakeSize } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";
import { checkGrid } from "./grid.js";

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export const size = defineUtil({
  name: "size",
  toVars: ({ base, size }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(size)) {
      vars[`${name}-px`] = `${px}px`;
      vars[`${name}-rem`] = `${px / base.fontSize}rem`;
    }
    return vars;
  },
  toUtil: createMakeSize,
  check: ({ config }) =>
    checkGrid(
      config,
      Object.entries(config.size).map(([name, px]) => [`size.${name}`, px])
    )
});
