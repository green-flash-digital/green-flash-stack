/**
 * Studio's fixed layout dimensions: `makeLayout("gutters")`.
 * Values in tokens.json `custom.layout` are px; the CSS variables are rem.
 *   header-height         the header; sticky offsets are measured from it
 *   max-width             the widest the content area goes
 *   gutters               the padding of each layout
 *   section-title-height  the title bar of each section
 *   modal-gutters         the padding of dialogs (header, body and footer)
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
