/**
 * `@chamfer-css/core/theme`: everything a project's `.chamfer/theme.ts` and
 * a shareable util need. Safe to import anywhere (no Node dependencies).
 */
export { BUILT_IN_NAMESPACES, createTheme, cssVar, toCss } from "./theme.js";
export type {
  BuiltInNamespace,
  BuiltInTokens,
  Extension,
  None,
  Scale,
  Theme,
  Tokens,
  UtilInput,
  Vars,
  WithBuiltIns
} from "./theme.js";
export { builtIns } from "./built-ins/index.js";
export type { ResetElement } from "./built-ins/makeReset.js";
