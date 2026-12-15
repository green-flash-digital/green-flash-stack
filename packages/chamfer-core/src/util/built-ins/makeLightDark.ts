import { defineUtil, type TokenMap } from "../define.js";
import { withOpacity } from "./shared.js";

export type ColorArg<C extends string> = C | readonly [C, { opacity: number }];
export type MakeLightDark<T extends TokenMap = TokenMap> = (
  light: ColorArg<T["color"]>,
  dark: ColorArg<T["color"]>
) => string;

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const lightDark = defineUtil({
  name: "lightDark",
  toVars: () => ({}),
  toUtil: (_vars, { prefix }): MakeLightDark => {
    const resolve = (arg: ColorArg<string>) =>
      typeof arg === "string"
        ? `var(--${prefix}-color-${arg})`
        : withOpacity(`var(--${prefix}-color-${arg[0]})`, arg[1].opacity);
    return (light, dark) => `light-dark(${resolve(light)}, ${resolve(dark)})`;
  }
});
