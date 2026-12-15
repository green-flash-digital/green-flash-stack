/**
 * Built-in utils. Written exactly like a shared util: a generic
 * extension that says which namespaces it needs, typed by whatever theme
 * uses it. createTheme() applies them.
 */
import type { Extension, None, Scale, Theme, Tokens } from "./theme.js";

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;

export function color<T extends Tokens & { color: Scale }>(): Extension<
  T,
  None,
  {
    /** `makeColor("primary-300", { opacity: 0.5 })` */
    makeColor: (token: keyof T["color"] & string, options?: { opacity?: number }) => string;
  }
> {
  return {
    utils: ({ vars }) => ({
      makeColor: (token, options) => {
        const opacity = options?.opacity ?? 1;
        if (opacity === 1) return vars.color(token);
        return `color-mix(in oklch, ${vars.color(token)}, transparent ${parseFloat(((1 - opacity) * 100).toFixed(4))}%)`;
      }
    })
  };
}

export function space<T extends Tokens & { space: Scale }>(): Extension<
  T,
  None,
  {
    /** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
    makeSpace: (px: StepOf<keyof T["space"]>, options?: { unit?: "px" | "rem" }) => string;
  }
> {
  return {
    utils: ({ vars }) => ({
      makeSpace: (px, options) => vars.space(`${px}-${options?.unit ?? "rem"}`)
    })
  };
}

export function responsive<T extends Tokens & { breakpoint: Scale }>(): Extension<
  T,
  None,
  {
    /** `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)` */
    makeResponsive: (range: {
      from?: keyof T["breakpoint"] & string;
      to?: keyof T["breakpoint"] & string;
    }) => string;
  }
> {
  return {
    utils: ({ tokens }) => ({
      makeResponsive: ({ from, to }) => {
        const min = from ? `(min-width: ${tokens.breakpoint[from]})` : undefined;
        const max = to ? `(max-width: calc(${tokens.breakpoint[to]} - 1px))` : undefined;
        if (!min && !max) throw new Error("makeResponsive needs `from`, `to` or both");
        return `@media ${[min, max].filter(Boolean).join(" and ")}`;
      }
    })
  };
}

export function custom<T extends Tokens & { custom: Scale }>(): Extension<
  T,
  None,
  {
    makeCustom: (token: keyof T["custom"] & string) => string;
  }
> {
  return { utils: ({ vars }) => ({ makeCustom: vars.custom }) };
}

export function builtIns<
  T extends Tokens & { color: Scale; space: Scale; breakpoint: Scale; custom: Scale },
  U
>(theme: Theme<T, U>) {
  return theme.use(color()).use(space()).use(responsive()).use(custom());
}
