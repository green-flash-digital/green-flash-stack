/** px values in tokens.json, rem in CSS: `makeLayout("max-width")` */
import { defineUtil } from "@chamfer-css/core/runtime";

import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "layout",
  toVars: (config) =>
    Object.fromEntries(
      Object.entries(config.custom.layout).map(([name, px]) => [
        name,
        `${Number(px) / config.base.fontSize}rem`
      ])
    ),
  toUtil:
    (_vars, { cssVar }) =>
    (token: Token<"layout">) =>
      cssVar(token)
});
