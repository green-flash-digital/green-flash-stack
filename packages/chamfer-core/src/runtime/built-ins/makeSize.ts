import { defineUtil, type TokenMap, type CSSVars } from "../define.js";
import { checkGrid } from "./grid.js";

/** "button-px" | "button-rem" | … → "button" | … */
type NameOf<K> = K extends `${infer N}-px` ? N : never;
export type MakeSize<T extends TokenMap = TokenMap> = (
  name: NameOf<T["size"]>,
  options?: { unit?: "px" | "rem" }
) => string;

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
  toUtil:
    (_vars, { cssVar }) =>
    (name: string, options?: { unit?: "px" | "rem" }) =>
      cssVar(`${name}-${options?.unit ?? "rem"}`),
  check: ({ config }) =>
    checkGrid(
      config,
      Object.entries(config.size).map(([name, px]) => [`size.${name}`, px])
    )
});
