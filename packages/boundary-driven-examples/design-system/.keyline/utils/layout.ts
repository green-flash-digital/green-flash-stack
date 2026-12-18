/**
 * The app layout's fixed dimensions: `makeLayout("header-height")`.
 * Values in tokens.json `custom.layout` are px; the CSS variables are rem.
 *   header-height      the app header
 *   sidebar-width      the app's navigation sidebar
 *   content-max-width  the widest a page's content goes
 *   prose-max-width    the widest a column of reading text goes
 */
import { defineUtil } from "@keylinejs/core";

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
