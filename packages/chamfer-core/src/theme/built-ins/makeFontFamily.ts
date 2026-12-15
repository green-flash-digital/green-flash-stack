import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makeFontFamily("source-sans-3")` */
export const fontFamily = defineBuiltIn({
  namespace: "fontFamily",
  // Family keys are already kebab-case (the schema normalizes them).
  tokens: ({ config }) => {
    const tokens: Scale = {};
    for (const [family, def] of Object.entries(config.font.families)) {
      tokens[family] = `"${def.family}", ${def.fallback}`;
    }
    return tokens;
  },
  util: <T extends Tokens & { fontFamily: Scale }>(): Extension<
    T,
    None,
    { makeFontFamily: (family: keyof T["fontFamily"] & string) => string }
  > => ({ utils: ({ vars }) => ({ makeFontFamily: vars.fontFamily }) })
});
