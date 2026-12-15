import type { Extension, None, Scale, Tokens } from "../theme.js";

/** `makeFontWeight("source-sans-3-bold")` */
export function fontWeight<T extends Tokens & { fontWeight: Scale }>(): Extension<
  T,
  None,
  { makeFontWeight: (weight: keyof T["fontWeight"] & string) => string }
> {
  return { utils: ({ vars }) => ({ makeFontWeight: vars.fontWeight }) };
}
