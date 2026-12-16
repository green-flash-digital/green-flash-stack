import {
  defineUtil,
  type CSSVars,
  cssVarName,
  type TokenMap,
  type UtilHelpers
} from "../define.js";
import { withOpacity } from "./shared.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type ColorArg<C extends string> = C | readonly [C, { opacity: number }];
export type MakeLightDark<T extends TokenMap = TokenMap> = (
  light: ColorArg<T["color"]>,
  dark: ColorArg<T["color"]>
) => string;

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const createMakeLightDark = (_vars: CSSVars, { prefix }: UtilHelpers): MakeLightDark => {
  const resolve = (arg: ColorArg<string>) =>
    typeof arg === "string"
      ? `var(${cssVarName(prefix, "color", arg)})`
      : withOpacity(`var(${cssVarName(prefix, "color", arg[0])})`, arg[1].opacity);
  return (light, dark) => `light-dark(${resolve(light)}, ${resolve(dark)})`;
};

// ---- at build time: the definition (tree-shaken out of apps) -----------------

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const lightDark = /* @__PURE__ */ defineUtil({
  name: "lightDark",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeLightDark
});
