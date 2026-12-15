import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makeResponsive({ from: "tablet" })` → `@media (min-width: 768px)` */
export const responsive = defineBuiltIn({
  namespace: "breakpoint",
  tokens: ({ config }) => {
    const tokens: Scale = {};
    for (const [name, px] of Object.entries(config.response.breakpoints)) tokens[name] = `${px}px`;
    return tokens;
  },
  util: <T extends Tokens & { breakpoint: Scale }>(): Extension<
    T,
    None,
    {
      makeResponsive: (range: {
        from?: keyof T["breakpoint"] & string;
        to?: keyof T["breakpoint"] & string;
      }) => string;
    }
  > => ({
    utils: ({ tokens }) => ({
      makeResponsive: ({ from, to }) => {
        const min = from ? `(min-width: ${tokens.breakpoint[from]})` : undefined;
        const max = to ? `(max-width: calc(${tokens.breakpoint[to]} - 1px))` : undefined;
        if (!min && !max) throw new Error("makeResponsive needs `from`, `to` or both");
        return `@media ${[min, max].filter(Boolean).join(" and ")}`;
      }
    })
  })
});
