/** Radii as the live build made them, for one theme (themes can change them). */
import { cssVarName } from "@chamfer-css/core/runtime";

import { varsForTheme } from "../css-vars";

export type RadiusToken = { name: string; cssVar: string; value: string };

export function radiusTokens(rootCss: string, prefix: string, theme: string): RadiusToken[] {
  const start = cssVarName(prefix, "radius", "");
  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(start))
    .map(({ name, value }) => ({ name: name.slice(start.length), cssVar: name, value }));
}
