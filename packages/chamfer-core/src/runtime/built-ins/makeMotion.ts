import {
  type CSSVars,
  cssVarName,
  type TokenMap,
  type UtilHelpers,
  type UtilDefinition
} from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeDuration<T extends TokenMap = TokenMap> = (name: T["duration"]) => string;
export type MakeEasing<T extends TokenMap = TokenMap> = (name: T["easing"]) => string;
export type MakeTransition<T extends TokenMap = TokenMap> = (
  properties: string | readonly string[],
  duration: T["duration"],
  easing: T["easing"]
) => string;

/** `makeDuration("base")` → `var(--p-duration-base)`; 0.01ms under reduced motion. */
export const createMakeDuration =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeDuration =>
  (name) =>
    cssVar(name);

/** `makeEasing("enter")` → `var(--p-easing-enter)`, a timing function. */
export const createMakeEasing =
  (_vars: CSSVars, { cssVar }: UtilHelpers): MakeEasing =>
  (name) =>
    cssVar(name);

/**
 * `makeTransition(["opacity", "transform"], "base", "standard")` →
 * `opacity var(--p-duration-base) var(--p-easing-standard), transform …`,
 * the value for `transition:`.
 */
export const createMakeTransition =
  (_vars: CSSVars, { config, prefix }: UtilHelpers): MakeTransition =>
  (properties, durationName, easingName) => {
    if (config.motion.duration[durationName] === undefined)
      throw new Error(`No duration named "${durationName}"`);
    if (config.motion.easing[easingName] === undefined)
      throw new Error(`No easing named "${easingName}"`);
    const list = typeof properties === "string" ? [properties] : properties;
    if (list.length === 0) throw new Error("makeTransition needs at least one property");
    const timing = `var(${cssVarName(prefix, "duration", durationName)}) var(${cssVarName(prefix, "easing", easingName)})`;
    return list.map((property) => `${property} ${timing}`).join(", ");
  };

// ---- at build time: the definition (a plain object, so apps drop it) ---------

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
export const duration: UtilDefinition<CSSVars, MakeDuration> = {
  name: "duration",
  toVars: ({ motion }) => {
    const vars: CSSVars = {};
    for (const [name, ms] of Object.entries(motion.duration)) vars[name] = `${ms}ms`;
    return vars;
  },
  toUtil: createMakeDuration
};

/** `makeEasing("enter")` → `var(--p-easing-enter)`, a timing function. */
export const easing: UtilDefinition<CSSVars, MakeEasing> = {
  name: "easing",
  toVars: ({ motion }) => ({ ...motion.easing }),
  toUtil: createMakeEasing
};

/**
 * `makeTransition(["opacity", "transform"], "base", "standard")` →
 * `opacity var(--p-duration-base) var(--p-easing-standard), transform …`,
 * the value for `transition:`.
 */
export const transition: UtilDefinition<CSSVars, MakeTransition> = {
  name: "transition",
  toVars: () => ({}),
  toUtil: createMakeTransition
};
