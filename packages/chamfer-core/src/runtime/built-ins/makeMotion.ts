import { createMakeDuration, createMakeEasing, createMakeTransition } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/**
 * What every duration becomes under `prefers-reduced-motion: reduce`.
 * Not 0: a 0s transition never fires `transitionend`, and code waiting
 * for it would hang.
 */
export const REDUCED_DURATION = "0.01ms";

/**
 * `makeDuration("base")` → `var(--p-duration-base)`; tokens.json
 * `motion.duration` is ms. Under reduced motion every duration drops to
 * 0.01ms in root.css, so anything built from these respects it.
 */
export const duration = defineUtil({
  name: "duration",
  toVars: ({ motion }) => {
    const vars: CSSVars = {};
    for (const [name, ms] of Object.entries(motion.duration)) vars[name] = `${ms}ms`;
    return vars;
  },
  toUtil: createMakeDuration
});

/** `makeEasing("enter")` → `var(--p-easing-enter)`, a timing function. */
export const easing = defineUtil({
  name: "easing",
  toVars: ({ motion }) => ({ ...motion.easing }),
  toUtil: createMakeEasing
});

/**
 * `makeTransition(["opacity", "transform"], "base", "standard")` →
 * `opacity var(--p-duration-base) var(--p-easing-standard), transform …`,
 * the value for `transition:`.
 */
export const transition = defineUtil({
  name: "transition",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeTransition
});
