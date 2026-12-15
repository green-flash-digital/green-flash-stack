/**
 * A SHAREABLE util: works with any theme that has `color` and `radius`,
 * adds default `focusRing` tokens, and is typed by the theme that uses it.
 * A tokens package (documints-tokens) would export utils like this.
 */
import type { Extension, Scale, Tokens } from "@chamfer-css/core/theme";

const defaults = { focusRing: { width: "2px", offset: "2px" } } as const;

export function focusRing<T extends Tokens & { color: Scale; radius: Scale }>(): Extension<
  T,
  typeof defaults,
  {
    makeFocusRing: (color: keyof T["color"] & string, radius: keyof T["radius"] & string) => string;
  }
> {
  return {
    tokens: defaults,
    utils: ({ vars }) => ({
      makeFocusRing: (color, radius) => `
        outline: ${vars.focusRing("width")} solid ${vars.color(color)};
        outline-offset: ${vars.focusRing("offset")};
        border-radius: ${vars.radius(radius)};
      `
    })
  };
}
