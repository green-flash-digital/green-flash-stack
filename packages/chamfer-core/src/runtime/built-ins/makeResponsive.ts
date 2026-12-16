import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeResponsive<T extends TokenMap = TokenMap> = (range: {
  from?: T["breakpoint"];
  to?: T["breakpoint"];
}) => string;

/**
 * `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)`.
 * Media queries can't use var(), so this reads the values themselves.
 */
export const createMakeResponsive =
  (vars: CSSVars, _helpers: UtilHelpers): MakeResponsive =>
  ({ from, to }) => {
    const min = from ? `(min-width: ${vars[from]})` : undefined;
    const max = to ? `(max-width: calc(${vars[to]} - 1px))` : undefined;
    if (!min && !max) throw new Error("makeResponsive needs `from`, `to` or both");
    return `@media ${[min, max].filter(Boolean).join(" and ")}`;
  };

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)` */
export const responsive: UtilDefinition<CSSVars, MakeResponsive> = {
  name: "breakpoint",
  toVars: ({ breakpoint }) => {
    const vars: CSSVars = {};
    for (const [name, px] of Object.entries(breakpoint)) vars[name] = `${px}px`;
    return vars;
  },
  // Media queries can't use var(), so this reads the values themselves.
  toUtil: createMakeResponsive
};
