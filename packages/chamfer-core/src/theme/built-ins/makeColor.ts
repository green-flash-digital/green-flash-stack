import type { Extension, None, Scale, Tokens } from "../theme.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

/** `makeColor("primary-300", { opacity: 0.5 })` */
export function color<T extends Tokens & { color: Scale }>(): Extension<
  T,
  None,
  { makeColor: (token: keyof T["color"] & string, options?: OpacityOptions) => string }
> {
  return {
    utils: ({ vars }) => ({
      makeColor: (token, options) => withOpacity(vars.color(token), options?.opacity)
    })
  };
}
