/**
 * The built-in utils: each is a `defineUtil`, like yours, in its own file,
 * with an exported type named after it (`makeColor` → `MakeColor<Tokens>`)
 * that the generated file uses to type it by the project's token names.
 * Keyed by util name; the order is the build order and the CSS order.
 */
import type { AnyUtilDefinition } from "../define.js";
import { color } from "./makeColor.js";
import { container, containerQuery } from "./makeContainer.js";
import { focusRing } from "./makeFocusRing.js";
import { fontFamily } from "./makeFontFamily.js";
import { fontWeight } from "./makeFontWeight.js";
import { layer } from "./makeLayer.js";
import { lightDark } from "./makeLightDark.js";
import { duration, easing, transition } from "./makeMotion.js";
import { px } from "./makePx.js";
import { radius } from "./makeRadius.js";
import { rem } from "./makeRem.js";
import { reset } from "./makeReset.js";
import { responsive } from "./makeResponsive.js";
import { semanticColor } from "./makeSemanticColor.js";
import { size } from "./makeSize.js";
import { space } from "./makeSpace.js";
import { text } from "./makeText.js";
import { visuallyHidden } from "./makeVisuallyHidden.js";

export const builtIns = {
  makeRem: rem,
  makeColor: color,
  makeSemanticColor: semanticColor,
  makeLightDark: lightDark,
  makeSpace: space,
  makeSize: size,
  makeResponsive: responsive,
  makeContainer: container,
  makeContainerQuery: containerQuery,
  makeRadius: radius,
  makeLayer: layer,
  makeDuration: duration,
  makeEasing: easing,
  makeTransition: transition,
  makeFocusRing: focusRing,
  makeFontFamily: fontFamily,
  makeFontWeight: fontWeight,
  makeText: text,
  makePx: px,
  makeReset: reset,
  makeVisuallyHidden: visuallyHidden
} as const;

/** [util name, definition], in build order. */
export const BUILT_INS = Object.entries(builtIns) as [keyof typeof builtIns, AnyUtilDefinition][];

/** Names a custom util can't take: built-in names ("color") and their utils' names ("rem"). */
export const RESERVED_UTIL_NAMES: readonly string[] = BUILT_INS.flatMap(([util, definition]) => [
  definition.name,
  util.charAt(4).toLowerCase() + util.slice(5)
]);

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
} from "../create.js";
