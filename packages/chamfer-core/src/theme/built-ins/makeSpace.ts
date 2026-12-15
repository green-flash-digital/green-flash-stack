import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export const space = defineBuiltIn({
  namespace: "space",
  /** Baseline-grid steps (or a manual list), each as px and rem. */
  tokens: ({ config }) => {
    const { baseFontSize, baselineGrid, space } = config.sizeAndSpace;
    const steps =
      space.mode === "manual"
        ? space.variants
        : Array.from({ length: space.variants ?? 0 }, (_, i) => baselineGrid * (i + 1));
    const tokens: Scale = {};
    for (const px of steps) {
      tokens[`${px}-px`] = `${px}px`;
      tokens[`${px}-rem`] = `${px / baseFontSize}rem`;
    }
    return tokens;
  },
  util: <T extends Tokens & { space: Scale }>(): Extension<
    T,
    None,
    { makeSpace: (px: StepOf<keyof T["space"]>, options?: { unit?: "px" | "rem" }) => string }
  > => ({
    utils: ({ vars }) => ({
      makeSpace: (px, options) => vars.space(`${px}-${options?.unit ?? "rem"}`)
    })
  })
});
