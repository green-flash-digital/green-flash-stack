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
  Vars,
  WithBuiltIns
} from "./theme.js";
export { BUILT_IN_NAMESPACES, BUILT_INS, builtIns } from "./built-ins/index.js";
export type { BuiltIn, BuiltInInput, BuiltInNamespace } from "./built-ins/index.js";
export type { ResetElement } from "./built-ins/makeReset.js";
