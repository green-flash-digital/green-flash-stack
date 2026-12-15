import type { Extension, None, Scale, Tokens } from "../theme.js";

/** `makeCustom("layout-max-width")`: a token from tokens.json `custom`. */
export function custom<T extends Tokens & { custom: Scale }>(): Extension<
  T,
  None,
  { makeCustom: (token: keyof T["custom"] & string) => string }
> {
  return { utils: ({ vars }) => ({ makeCustom: vars.custom }) };
}
