import type { Extension, None, Scale, Tokens } from "../theme.js";

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export function space<T extends Tokens & { space: Scale }>(): Extension<
  T,
  None,
  { makeSpace: (px: StepOf<keyof T["space"]>, options?: { unit?: "px" | "rem" }) => string }
> {
  return {
    utils: ({ vars }) => ({
      makeSpace: (px, options) => vars.space(`${px}-${options?.unit ?? "rem"}`)
    })
  };
}
