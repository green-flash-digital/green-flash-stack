/**
 * The docs layout's fixed dimensions: `makeLayout("header-height")`.
 * Values in tokens.json `custom.layout` are px; the CSS variables are rem.
 *   header-height  the height of the header
 *   max-width      the widest the docs layout goes
 */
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
