import { defineUtil, type CSSVars, type TokenMap, type UtilHelpers } from "../define.js";
import { checkGrid } from "./grid.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

/** "button-px" | "button-rem" | … → "button" | … */
type SizeOf<K> = K extends `${infer N}-px` ? N : never;
export type MakeSize<T extends TokenMap = TokenMap> = (
  name: SizeOf<T["size"]>,
  options?: { unit?: "px" | "rem" }
) => string;

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export const createMakeSize =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeSize =>
  (name, options) =>
    cssVar(`${name}-${options?.unit ?? "rem"}`);

// ---- at build time: the definition (tree-shaken out of apps) -----------------

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export const size = /* @__PURE__ */ defineUtil({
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
