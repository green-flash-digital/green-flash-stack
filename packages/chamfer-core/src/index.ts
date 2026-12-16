/**
 * `@chamfer-css/core`: everything an app and its util files import.
 *
 * - `defineUtil` and its types, for your own utils in `.chamfer/utils/`.
 * - The `Make*` types, for typing your own helpers around the built-ins.
 * - `createMake*`, which the generated `_generated/make*.ts` files call
 *   (each lives with its built-in in src/runtime/built-ins/).
 *   You won't call these yourself: import `makeSpace` and friends from
 *   your `_generated/index.js`.
 *
 * Safe anywhere and tree-shakable. Each built-in file holds its runtime
 * half (`createMake*`, re-exported here) and its build half: a plain
 * `UtilDefinition` object with toVars and checks. A plain object can't have
 * side effects, so with `sideEffects: false` an app keeps only the runtime
 * half of the utils it imports. The size test in scripts/ fails the build
 * if that ever stops being true.
 */
export { defineUtil } from "./runtime/define.js";
export type {
  Config,
  CSSVars,
  TokenMap,
  Util,
  UtilDefinition,
  CreateMake,
  UtilData,
  UtilHelpers,
  UtilProblem
} from "./runtime/define.js";
export { createMakeColor, type MakeColor } from "./runtime/built-ins/makeColor.js";
export {
  createMakeContainer,
  createMakeContainerQuery,
  type ContainerQueryData,
  type MakeContainer,
  type MakeContainerQuery
} from "./runtime/built-ins/makeContainer.js";
export {
  createMakeFocusRing,
  type FocusRingOptions,
  type MakeFocusRing
} from "./runtime/built-ins/makeFocusRing.js";
export { createMakeFontFamily, type MakeFontFamily } from "./runtime/built-ins/makeFontFamily.js";
export { createMakeFontWeight, type MakeFontWeight } from "./runtime/built-ins/makeFontWeight.js";
export { createMakeLayer, type MakeLayer } from "./runtime/built-ins/makeLayer.js";
export {
  createMakeLightDark,
  type ColorArg,
  type MakeLightDark
} from "./runtime/built-ins/makeLightDark.js";
export {
  createMakeDuration,
  createMakeEasing,
  createMakeTransition,
  type MakeDuration,
  type MakeEasing,
  type MakeTransition
} from "./runtime/built-ins/makeMotion.js";
export { createMakePx, type MakePx } from "./runtime/built-ins/makePx.js";
export { createMakeRadius, type MakeRadius } from "./runtime/built-ins/makeRadius.js";
export { createMakeRem, type MakeRem } from "./runtime/built-ins/makeRem.js";
export {
  createMakeReset,
  type ResetElement,
  type MakeReset
} from "./runtime/built-ins/makeReset.js";
export { createMakeResponsive, type MakeResponsive } from "./runtime/built-ins/makeResponsive.js";
export {
  createMakeSemanticColor,
  type MakeSemanticColor
} from "./runtime/built-ins/makeSemanticColor.js";
export { createMakeSize, type MakeSize } from "./runtime/built-ins/makeSize.js";
export { createMakeSpace, type MakeSpace } from "./runtime/built-ins/makeSpace.js";
export { createMakeText, type MakeText } from "./runtime/built-ins/makeText.js";
export {
  createMakeVisuallyHidden,
  type MakeVisuallyHidden
} from "./runtime/built-ins/makeVisuallyHidden.js";
export type { OpacityOptions } from "./runtime/built-ins/shared.js";
