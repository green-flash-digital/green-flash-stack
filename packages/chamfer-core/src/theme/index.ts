/**
 * `@chamfer-css/core/theme`: everything a project's `.chamfer/theme.ts` and
 * a shareable util need. Safe to import anywhere (no Node dependencies).
 */
export { createTheme, cssVar, toCss } from "./theme.js";
export type {
  BuiltInTokens,
  Extension,
  None,
  Scale,
  Theme,
  Tokens,
  UtilInput,
  Vars
} from "./theme.js";
export { color, custom, responsive, space } from "./built-ins.js";
