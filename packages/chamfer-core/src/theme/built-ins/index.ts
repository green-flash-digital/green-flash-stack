/**
 * The built-in utils. Each is written exactly like a shareable util: a
 * generic extension that names the namespaces it needs and is typed by the
 * theme that uses it. `createTheme` applies them all.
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

export function builtIns<T extends Tokens & BuiltInTokens, U>(theme: Theme<T, U>) {
  return theme
    .use(color())
    .use(lightDark())
    .use(semanticColor())
    .use(space())
    .use(size())
    .use(responsive())
    .use(custom())
    .use(fontFamily())
    .use(fontWeight())
    .use(fontVariant())
    .use(rem())
    .use(px())
    .use(reset())
    .use(visuallyHidden());
}
