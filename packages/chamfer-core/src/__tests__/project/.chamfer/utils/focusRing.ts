/**
 * A composed util: its own vars written out (so `cssVar` only takes
 * "width" | "offset"), plus two other utils.
 */
import { defineUtil } from "@chamfer-css/core/runtime";

import { makeColor } from "../_generated/makeColor.js";
import { makeRadius } from "../_generated/makeRadius.js";
import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "focusRing",
  toVars: ({ custom }) => ({
    width: `${custom.focusRing.width}px`,
    offset: `${custom.focusRing.offset}px`
  }),
  toUtil:
    (_vars, { cssVar }) =>
    (color: Token<"color">, radius: Token<"radius">) =>
      `
      outline: ${cssVar("width")} solid ${makeColor(color)};
      outline-offset: ${cssVar("offset")};
      border-radius: ${makeRadius(radius)};
    `
});
