/** Values used as written: `makeElevation("low")` */
import { defineUtil } from "@chamfer-css/core/util";

import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "elevation",
  toVars: (config) => ({ ...config.custom.elevation }),
  toUtil:
    (_vars, { cssVar }) =>
    (level: Token<"elevation">) =>
      cssVar(level)
});
