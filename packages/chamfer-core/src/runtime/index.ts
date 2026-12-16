/**
 * `@chamfer-css/core/runtime`: what util files and the generated
 * `_generated/make*.ts` import. Safe anywhere: no Node, no zod, no chroma
 * (color's build-time code loads lazily and never runs in an app).
 */
export { cssVarName, defineUtil, toKebab, utilNameOf } from "./define.js";
export type {
  AnyUtilDefinition,
  Config,
  CSSVars,
  TokenMap,
  Util,
  UtilDefinition,
  UtilHelpers,
  UtilProblem
} from "./define.js";
export { BUILT_INS, builtIns, RESERVED_UTIL_NAMES } from "./built-ins/index.js";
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
