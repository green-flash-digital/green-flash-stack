/**
 * The built-in utils as apps run them: `createMake<Name>(vars, helpers)`
 * returns `make<Name>`. The generated `_generated/make*.ts` files call these
 * with the vars written in. Nothing here builds anything: no zod, no chroma,
 * no tokens.json checks (those live in ./built-ins, which only the build
 * loads), so an app bundles only the utils it imports.
 */
import { cssVarName, type CSSVars, type TokenMap, type UtilHelpers } from "./define.js";

type Helpers = UtilHelpers<CSSVars>;

// ---- shared ---------------------------------------------------------------------

export type OpacityOptions = { opacity?: number };

/** `opacity` < 1 mixes the color with transparent. */
export function withOpacity(ref: string, opacity = 1): string {
  if (opacity === 1) return ref;
  return `color-mix(in oklch, ${ref}, transparent ${parseFloat(((1 - opacity) * 100).toFixed(4))}%)`;
}

// ---- units -------------------------------------------------------------------------

export type MakeRem<_T extends TokenMap = TokenMap> = (px: number) => string;

/** `makeRem(24)` → `1.5rem` */
export const createMakeRem =
  (_vars: CSSVars, { config }: Helpers): MakeRem =>
  (px) =>
    `${px / config.base.fontSize}rem`;

export type MakePx<_T extends TokenMap = TokenMap> = (value: number) => string;

/** `makePx(12)` → `12px` */
export const createMakePx =
  (_vars: CSSVars, _helpers: Helpers): MakePx =>
  (value) =>
    `${value}px`;

// ---- color -------------------------------------------------------------------------

export type MakeColor<T extends TokenMap = TokenMap> = (
  token: T["color"],
  options?: OpacityOptions
) => string;

/** `makeColor("primary-300", { opacity: 0.5 })` */
export const createMakeColor =
  (_vars: CSSVars, { cssVar }: Helpers): MakeColor =>
  (token, options) =>
    withOpacity(cssVar(token), options?.opacity);

export type MakeSemanticColor<T extends TokenMap = TokenMap> = (
  role: T["semantic"],
  options?: OpacityOptions
) => string;

/** `makeSemanticColor("text")`: a role whose color switches with light/dark mode. */
export const createMakeSemanticColor =
  (_vars: CSSVars, { cssVar }: Helpers): MakeSemanticColor =>
  (role, options) =>
    withOpacity(cssVar(role), options?.opacity);

export type ColorArg<C extends string> = C | readonly [C, { opacity: number }];
export type MakeLightDark<T extends TokenMap = TokenMap> = (
  light: ColorArg<T["color"]>,
  dark: ColorArg<T["color"]>
) => string;

/**
 * A typed `light-dark()`: `makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])`.
 * Needs `color-scheme` on a containing element. Chrome 123+, Firefox 120+, Safari 17.5+.
 */
export const createMakeLightDark = (_vars: CSSVars, { prefix }: Helpers): MakeLightDark => {
  const resolve = (arg: ColorArg<string>) =>
    typeof arg === "string"
      ? `var(${cssVarName(prefix, "color", arg)})`
      : withOpacity(`var(${cssVarName(prefix, "color", arg[0])})`, arg[1].opacity);
  return (light, dark) => `light-dark(${resolve(light)}, ${resolve(dark)})`;
};

// ---- space and size ----------------------------------------------------------------

/** "4-px" | "4-rem" | … → 4 | … */
type StepOf<K> = K extends `${infer N extends number}-px` ? N : never;
export type MakeSpace<T extends TokenMap = TokenMap> = (
  px: StepOf<T["space"]>,
  options?: { unit?: "px" | "rem" }
) => string;

/** `makeSpace(8)` → rem; `makeSpace(8, { unit: "px" })` → px */
export const createMakeSpace =
  (_vars: CSSVars, { cssVar }: Helpers): MakeSpace =>
  (px, options) =>
    cssVar(`${px}-${options?.unit ?? "rem"}`);

/** "button-px" | "button-rem" | … → "button" | … */
type SizeOf<K> = K extends `${infer N}-px` ? N : never;
export type MakeSize<T extends TokenMap = TokenMap> = (
  name: SizeOf<T["size"]>,
  options?: { unit?: "px" | "rem" }
) => string;

/** `makeSize("button")` → rem; `makeSize("button", { unit: "px" })` → px */
export const createMakeSize =
  (_vars: CSSVars, { cssVar }: Helpers): MakeSize =>
  (name, options) =>
    cssVar(`${name}-${options?.unit ?? "rem"}`);

export type MakeRadius<T extends TokenMap = TokenMap> = (name: T["radius"]) => string;

/** `makeRadius("md")` → `var(--p-radius-md)` */
export const createMakeRadius =
  (_vars: CSSVars, { cssVar }: Helpers): MakeRadius =>
  (name) =>
    cssVar(name);

export type MakeLayer<T extends TokenMap = TokenMap> = (name: T["layer"]) => string;

/** `makeLayer("modal")` → `var(--p-layer-modal)`, a z-index. */
export const createMakeLayer =
  (_vars: CSSVars, { cssVar }: Helpers): MakeLayer =>
  (name) =>
    cssVar(name);

// ---- media and container queries -------------------------------------------------------

export type MakeResponsive<T extends TokenMap = TokenMap> = (range: {
  from?: T["breakpoint"];
  to?: T["breakpoint"];
}) => string;

/**
 * `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)`.
 * Media queries can't use var(), so this reads the values themselves.
 */
export const createMakeResponsive =
  (vars: CSSVars, _helpers: Helpers): MakeResponsive =>
  ({ from, to }) => {
    const min = from ? `(min-width: ${vars[from]})` : undefined;
    const max = to ? `(max-width: calc(${vars[to]} - 1px))` : undefined;
    if (!min && !max) throw new Error("makeResponsive needs `from`, `to` or both");
    return `@media ${[min, max].filter(Boolean).join(" and ")}`;
  };

/** "name-card" | "width-md" | … → "card" | … */
type ContainerOf<K> = K extends `name-${infer N}` ? N : never;
/** "name-card" | "width-md" | … → "md" | … */
type WidthOf<K> = K extends `width-${infer W}` ? W : never;

export type MakeContainer<T extends TokenMap = TokenMap> = (
  name: ContainerOf<T["container"]>
) => string;

/** `makeContainer("card")` → `container: card / inline-size;` */
export const createMakeContainer =
  (vars: CSSVars, _helpers: Helpers): MakeContainer =>
  (name) => {
    if (vars[`name-${name}`] === undefined) throw new Error(`No container named "${name}"`);
    return `container: ${name} / inline-size;`;
  };

export type MakeContainerQuery<T extends TokenMap = TokenMap> = (query: {
  name: ContainerOf<T["container"]>;
  from?: WidthOf<T["container"]>;
  to?: WidthOf<T["container"]>;
}) => string;

/**
 * `makeContainerQuery({ name: "card", from: "md" })` →
 * `@container card (min-width: 480px)`. Like media queries, container
 * queries can't use var(), so this writes the widths themselves.
 */
export const createMakeContainerQuery =
  (_vars: CSSVars, { config }: Helpers): MakeContainerQuery =>
  ({ name, from, to }) => {
    const { names, widths } = config.container;
    if (!names.includes(name)) throw new Error(`No container named "${name}"`);
    const px = (width: string) => {
      const value = widths[width];
      if (value === undefined) throw new Error(`No container width named "${width}"`);
      return value;
    };
    const min = from ? `(min-width: ${px(from)}px)` : undefined;
    const max = to ? `(max-width: ${px(to) - 1}px)` : undefined;
    if (!min && !max) throw new Error("makeContainerQuery needs `from`, `to` or both");
    return `@container ${name} ${[min, max].filter(Boolean).join(" and ")}`;
  };

// ---- type -------------------------------------------------------------------------

export type MakeFontFamily<T extends TokenMap = TokenMap> = (font: T["fontFamily"]) => string;

/** `makeFontFamily("sans")`: the font's typeface, then its fallback stack. */
export const createMakeFontFamily = (_vars: CSSVars, { cssVar }: Helpers): MakeFontFamily => cssVar;

export type MakeFontWeight<T extends TokenMap = TokenMap> = (weight: T["fontWeight"]) => string;

/** `makeFontWeight("bold")`: any weight some font is loaded in. */
export const createMakeFontWeight = (_vars: CSSVars, { cssVar }: Helpers): MakeFontWeight => cssVar;

/** Each style has a `<name>-letter-spacing` companion token; only `<name>` is a style. */
type StyleOf<K> = K extends `${string}-letter-spacing` ? never : K & string;
export type MakeText<T extends TokenMap = TokenMap> = (style: StyleOf<T["text"]>) => string;

/**
 * `makeText("heading")` → the `font` shorthand plus `letter-spacing`, which
 * the shorthand can't hold, as declarations for a CSS block.
 */
export const createMakeText =
  (_vars: CSSVars, { cssVar }: Helpers): MakeText =>
  (style) =>
    [`font: ${cssVar(style)}`, `letter-spacing: ${cssVar(`${style}-letter-spacing`)}`].join(
      ";\n  "
    );

// ---- motion -------------------------------------------------------------------------

export type MakeDuration<T extends TokenMap = TokenMap> = (name: T["duration"]) => string;
export type MakeEasing<T extends TokenMap = TokenMap> = (name: T["easing"]) => string;
export type MakeTransition<T extends TokenMap = TokenMap> = (
  properties: string | readonly string[],
  duration: T["duration"],
  easing: T["easing"]
) => string;

/** `makeDuration("base")` → `var(--p-duration-base)`; 0.01ms under reduced motion. */
export const createMakeDuration =
  (_vars: CSSVars, { cssVar }: Helpers): MakeDuration =>
  (name) =>
    cssVar(name);

/** `makeEasing("enter")` → `var(--p-easing-enter)`, a timing function. */
export const createMakeEasing =
  (_vars: CSSVars, { cssVar }: Helpers): MakeEasing =>
  (name) =>
    cssVar(name);

/**
 * `makeTransition(["opacity", "transform"], "base", "standard")` →
 * `opacity var(--p-duration-base) var(--p-easing-standard), transform …`,
 * the value for `transition:`.
 */
export const createMakeTransition =
  (_vars: CSSVars, { config, prefix }: Helpers): MakeTransition =>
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

// ---- focus ------------------------------------------------------------------------------

export type FocusRingOptions = {
  /** Draw the ring inside the element, for ones a container clips (overflow: hidden, a list's edge). */
  inset?: boolean;
};

/** Not typed by token names: the ring is one per theme. */
export type MakeFocusRing<_T extends TokenMap = TokenMap> = (options?: FocusRingOptions) => string;

/**
 * `&:focus-visible { ${makeFocusRing()} }` → `outline: … solid …;
 * outline-offset: …;`. An outline, not a box-shadow: outlines follow
 * border-radius, take no space, and survive forced-colors mode.
 */
export const createMakeFocusRing =
  (_vars: CSSVars, { config, prefix }: Helpers): MakeFocusRing =>
  (options) => {
    if (!config.focusRing) throw new Error("makeFocusRing needs focusRing in tokens.json");
    const v = (token: string) => `var(${cssVarName(prefix, "focusRing", token)})`;
    const offset = options?.inset ? `calc(-1 * (${v("width")} + ${v("offset")}))` : v("offset");
    return `outline: ${v("width")} solid ${v("color")}; outline-offset: ${offset};`;
  };

// ---- helpers ------------------------------------------------------------------------------

const VISUALLY_HIDDEN = `
  clip-path: inset(100%);
  clip: rect(1px, 1px, 1px, 1px);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export type MakeVisuallyHidden<_T extends TokenMap = TokenMap> = (options?: {
  focusable?: boolean;
}) => string;

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const createMakeVisuallyHidden =
  (_vars: CSSVars, _helpers: Helpers): MakeVisuallyHidden =>
  (options) =>
    options?.focusable
      ? `
      &:not(:focus):not(:focus-within) {
        ${VISUALLY_HIDDEN}
      }
    `
      : VISUALLY_HIDDEN;

export type ResetElement = "ul" | "button" | "body" | "anchor" | "input";
export type MakeReset<_T extends TokenMap = TokenMap> = (element: ResetElement) => string;

/** `makeReset("button")`: CSS that strips an element's browser defaults. */
export const createMakeReset = (_vars: CSSVars, _helpers: Helpers): MakeReset => resetCss;

function resetCss(element: ResetElement): string {
  switch (element) {
    case "ul":
      return `
        margin: 0;
        padding: 0;

        li {
          margin: 0;
          padding: 0;
          list-style-type: none;
        }
      `;
    case "button":
      return `
        margin: 0;
        padding: 0;
        border: none;
        background: none;
      `;
    case "body":
      return `
        margin: 0;
        padding: 0;
      `;
    case "anchor":
      return `
        text-decoration: none;
        color: inherit;

        &:visited {
          color: inherit;
        }
      `;
    case "input":
      return `
        margin: 0;
        padding: 0;
        border: none;
        background: none;
        font: inherit;
        color: inherit;
        appearance: none;
        outline: none;
        box-sizing: border-box;
        width: inherit;

        &[type="number"]::-webkit-inner-spin-button,
        &[type="number"]::-webkit-outer-spin-button {
          appearance: none;
          margin: 0;
        }

        &[type="range"]::-ms-track {
          background: transparent;
          border-color: transparent;
          color: transparent;
        },
        &[type="range"]::-webkit-slider-thumb {
          appearance: none;
          -webkit-appearance: none;
        }
        &[type="range"]:focus {
          outline: none;
        }
      `;
    default: {
      const _exhaustive: never = element;
      throw new Error(`Unhandled reset element: ${_exhaustive}`);
    }
  }
}
