import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** "button-px" | "button-rem" | … → "button" | … */
type NameOf<K> = K extends `${infer N}-px` ? N : never;

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export const size = defineBuiltIn({
  namespace: "size",
  tokens: ({ config }) => {
    const { baseFontSize, size } = config.sizeAndSpace;
    const tokens: Scale = {};
    for (const [name, px] of Object.entries(size.variants)) {
      tokens[`${name}-px`] = `${px}px`;
      tokens[`${name}-rem`] = `${px / baseFontSize}rem`;
    }
    return tokens;
  },
  util: <T extends Tokens & { size: Scale }>(): Extension<
    T,
    None,
    { makeSize: (name: NameOf<keyof T["size"]>, options?: { unit?: "px" | "rem" }) => string }
  > => ({
    utils: ({ vars }) => ({
      makeSize: (name, options) => vars.size(`${name}-${options?.unit ?? "rem"}`)
    })
  })
});
