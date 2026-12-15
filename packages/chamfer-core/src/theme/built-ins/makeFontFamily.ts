import type { Extension, None, Scale, Tokens } from "../theme.js";

/** `makeFontFamily("source-sans-3")` */
export function fontFamily<T extends Tokens & { fontFamily: Scale }>(): Extension<
  T,
  None,
  { makeFontFamily: (family: keyof T["fontFamily"] & string) => string }
> {
  return { utils: ({ vars }) => ({ makeFontFamily: vars.fontFamily }) };
}
