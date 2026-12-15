import type { Extension, None, Scale, Tokens } from "../theme.js";

/** "button-px" | "button-rem" | … → "button" | … */
type NameOf<K> = K extends `${infer N}-px` ? N : never;

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export function size<T extends Tokens & { size: Scale }>(): Extension<
  T,
  None,
  { makeSize: (name: NameOf<keyof T["size"]>, options?: { unit?: "px" | "rem" }) => string }
> {
  return {
    utils: ({ vars }) => ({
      makeSize: (name, options) => vars.size(`${name}-${options?.unit ?? "rem"}`)
    })
  };
}
