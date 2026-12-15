import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";
import { withOpacity } from "./shared.js";

type ColorArg<T extends { color: Scale }> =
  | (keyof T["color"] & string)
  | readonly [keyof T["color"] & string, { opacity: number }];

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const lightDark = defineBuiltIn({
  util: <T extends Tokens & { color: Scale }>(): Extension<
    T,
    None,
    { makeLightDark: (light: ColorArg<T>, dark: ColorArg<T>) => string }
  > => ({
    utils: ({ vars }) => {
      const resolve = (arg: ColorArg<T>) =>
        typeof arg === "string" ? vars.color(arg) : withOpacity(vars.color(arg[0]), arg[1].opacity);
      return { makeLightDark: (light, dark) => `light-dark(${resolve(light)}, ${resolve(dark)})` };
    }
  })
});
