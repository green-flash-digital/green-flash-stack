/** An atomic util: `makeRadius("md")` → `var(--documints-radius-md)` */
import { defineUtil } from "@chamfer-css/core/runtime";

import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "radius",
  toVars: (config) =>
    Object.fromEntries(Object.entries(config.custom.radius).map(([name, px]) => [name, `${px}px`])),
  toUtil:
    (_vars, { cssVar }) =>
    (size: Token<"radius">) =>
      cssVar(size)
});
