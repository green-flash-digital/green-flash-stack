/**
 * The built-in utils: each is a `defineUtil`, like yours, in its own file,
 * with an exported type named after it (`makeColor` → `MakeColor<Tokens>`)
 * that the generated file uses to type it by the project's token names.
 * Keyed by util name; the order is the build order and the CSS order.
 */
import type { AnyUtilDefinition } from "../define.js";
import { color } from "./makeColor.js";
import { fontFamily } from "./makeFontFamily.js";
import { fontVariant } from "./makeFontVariant.js";
import { fontWeight } from "./makeFontWeight.js";
import { lightDark } from "./makeLightDark.js";
import { px } from "./makePx.js";
import { rem } from "./makeRem.js";
import { reset } from "./makeReset.js";
import { responsive } from "./makeResponsive.js";
import { semanticColor } from "./makeSemanticColor.js";
import { size } from "./makeSize.js";
import { space } from "./makeSpace.js";
import { visuallyHidden } from "./makeVisuallyHidden.js";

export const builtIns = {
  makeRem: rem,
  makeColor: color,
  makeSemanticColor: semanticColor,
  makeLightDark: lightDark,
  makeSpace: space,
  makeSize: size,
  makeResponsive: responsive,
  makeFontFamily: fontFamily,
  makeFontWeight: fontWeight,
  makeFontVariant: fontVariant,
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

export type { MakeColor } from "./makeColor.js";
export type { MakeFontFamily } from "./makeFontFamily.js";
export type { MakeFontVariant } from "./makeFontVariant.js";
export type { MakeFontWeight } from "./makeFontWeight.js";
export type { ColorArg, MakeLightDark } from "./makeLightDark.js";
export type { MakePx } from "./makePx.js";
export type { MakeRem } from "./makeRem.js";
export type { MakeReset, ResetElement } from "./makeReset.js";
export type { MakeResponsive } from "./makeResponsive.js";
export type { MakeSemanticColor } from "./makeSemanticColor.js";
export type { MakeSize } from "./makeSize.js";
export type { MakeSpace } from "./makeSpace.js";
export type { MakeVisuallyHidden } from "./makeVisuallyHidden.js";
export type { OpacityOptions } from "./shared.js";
