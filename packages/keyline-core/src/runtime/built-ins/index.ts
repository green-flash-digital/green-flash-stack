/**
 * The built-in utils, each in its own file: `createMake<Name>` (what apps
 * run) and a `UtilDefinition` object, the same shape as your `defineUtil`,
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

/**
 * Built-ins whose `Make<Name>` type takes no token names (`makeRem(24)`), so
 * their generated file doesn't write `<Tokens>`. A type listed here that
 * becomes generic, or one missing that isn't, fails the fixtures' type check.
 */
export const UNTYPED_BUILT_INS: ReadonlySet<keyof typeof builtIns> = new Set([
  "makeRem",
  "makeFocusRing",
  "makePx",
  "makeReset",
  "makeVisuallyHidden"
]);

/** [util name, definition], in build order. */
export const BUILT_INS = Object.entries(builtIns) as [keyof typeof builtIns, AnyUtilDefinition][];

/** Names a custom util can't take: built-in names ("color") and their utils' names ("rem"). */
export const RESERVED_UTIL_NAMES: readonly string[] = BUILT_INS.flatMap(([util, definition]) => [
  definition.name,
  util.charAt(4).toLowerCase() + util.slice(5)
]);

export type { MakeColor } from "./makeColor.js";
export type { ContainerQueryData, MakeContainer, MakeContainerQuery } from "./makeContainer.js";
export type { FocusRingOptions, MakeFocusRing } from "./makeFocusRing.js";
export type { MakeFontFamily } from "./makeFontFamily.js";
export type { MakeFontWeight } from "./makeFontWeight.js";
export type { MakeLayer } from "./makeLayer.js";
export type { ColorArg, MakeLightDark } from "./makeLightDark.js";
export type { MakeDuration, MakeEasing, MakeTransition } from "./makeMotion.js";
export type { MakePx } from "./makePx.js";
export type { MakeRadius } from "./makeRadius.js";
export type { MakeRem } from "./makeRem.js";
export type { ResetElement, MakeReset } from "./makeReset.js";
export type { MakeResponsive } from "./makeResponsive.js";
export type { MakeSemanticColor } from "./makeSemanticColor.js";
export type { MakeSize } from "./makeSize.js";
export type { MakeSpace } from "./makeSpace.js";
export type { MakeText } from "./makeText.js";
export type { MakeVisuallyHidden } from "./makeVisuallyHidden.js";
export type { OpacityOptions } from "./shared.js";
