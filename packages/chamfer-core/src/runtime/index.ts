/**
 * Inside core: utils as the build sees them (definitions, with their
 * build-time toVars and checks). Not a package entry; apps import
 * `@chamfer-css/core` (src/index.ts), which never loads these.
 */
export { cssVarName, defineUtil, toKebab, utilNameOf } from "./define.js";
export type {
  AnyUtilDefinition,
  Config,
  CSSVars,
  TokenMap,
  Util,
  UtilDefinition,
  CreateMake,
  UtilData,
  UtilHelpers,
  UtilProblem
} from "./define.js";
export { BUILT_INS, builtIns, RESERVED_UTIL_NAMES, UNTYPED_BUILT_INS } from "./built-ins/index.js";
export { REDUCED_DURATION } from "./built-ins/makeMotion.js";
export {
  FOCUS_RING_MIN_CONTRAST,
  FOCUS_RING_MIN_WIDTH,
  surfaceRoles
} from "./built-ins/makeFocusRing.js";
export type {
  ColorArg,
  FocusRingOptions,
  MakeColor,
  MakeContainer,
  MakeContainerQuery,
  MakeDuration,
  MakeEasing,
  MakeFocusRing,
  MakeFontFamily,
  MakeFontWeight,
  MakeLayer,
  MakeLightDark,
  MakePx,
  MakeRadius,
  MakeRem,
  MakeReset,
  MakeResponsive,
  MakeSemanticColor,
  MakeSize,
  MakeSpace,
  MakeText,
  MakeTransition,
  MakeVisuallyHidden,
  OpacityOptions,
  ResetElement
} from "./built-ins/index.js";
