import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

/** `makeCustom("layout-max-width")`: a token from tokens.json `custom`. */
export const custom = defineBuiltIn({
  namespace: "custom",
  tokens: ({ config }) => {
    const { baseFontSize } = config.sizeAndSpace;
    const tokens: Scale = {};
    for (const [name, entry] of Object.entries(config.custom)) {
      tokens[name] =
        entry.type === "rem" ? `${entry.value / baseFontSize}rem` : String(entry.value);
    }
    return tokens;
  },
  util: <T extends Tokens & { custom: Scale }>(): Extension<
    T,
    None,
    { makeCustom: (token: keyof T["custom"] & string) => string }
  > => ({ utils: ({ vars }) => ({ makeCustom: vars.custom }) })
});
