/**
 * The built-ins, in order. Each file owns everything about one util: the
 * tokens it makes from tokens.json, any checks, and the util itself. The
 * build loops over BUILT_INS for tokens and checks; createTheme applies the
 * utils.
 */
import type { BuiltInTokens, Theme, Tokens } from "../theme.js";
import { color } from "./makeColor.js";
import { custom } from "./makeCustom.js";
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

/** Build order: a built-in's `tokens` sees the namespaces before it. Also the CSS order. */
export const BUILT_INS = [
  rem,
  color,
  semanticColor,
  lightDark,
  space,
  size,
  responsive,
  fontFamily,
  fontWeight,
  fontVariant,
  custom,
  px,
  reset,
  visuallyHidden
] as const;

/** The namespaces built-ins own ("base", "color", "semantic", …). */
export type BuiltInNamespace = NonNullable<(typeof BUILT_INS)[number]["namespace"]>;

export const BUILT_IN_NAMESPACES: readonly BuiltInNamespace[] = BUILT_INS.flatMap((b) =>
  b.namespace ? [b.namespace] : []
);

export function builtIns<T extends Tokens & BuiltInTokens, U>(theme: Theme<T, U>) {
  return theme
    .use(color.util())
    .use(lightDark.util())
    .use(semanticColor.util())
    .use(space.util())
    .use(size.util())
    .use(responsive.util())
    .use(custom.util())
    .use(fontFamily.util())
    .use(fontWeight.util())
    .use(fontVariant.util())
    .use(rem.util())
    .use(px.util())
    .use(reset.util())
    .use(visuallyHidden.util());
}

export type { BuiltIn, BuiltInInput } from "./define.js";
