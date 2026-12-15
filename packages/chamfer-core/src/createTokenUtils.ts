import { colorTemplate } from "./built-ins/makeColor.js";
import { customTemplate } from "./built-ins/makeCustom.js";
import { fontFamilyTemplate } from "./built-ins/makeFontFamily.js";
import { fontVariantTemplate } from "./built-ins/makeFontVariant.js";
import { fontWeightTemplate } from "./built-ins/makeFontWeight.js";
import { pxTemplate } from "./built-ins/makePx.js";
import { remTemplate } from "./built-ins/makeRem.js";
import { resetTemplate } from "./built-ins/makeReset.js";
import { responsiveTemplate } from "./built-ins/makeResponsive.js";
import { sizeTemplate } from "./built-ins/makeSize.js";
import { spaceTemplate } from "./built-ins/makeSpace.js";
import type { TokenManifest } from "./TokenManifest.js";

export type { TokenManifest };

export function createTokenUtils<T extends TokenManifest>(tokens: T) {
  return {
    ...colorTemplate.util(tokens),
    ...customTemplate.util(tokens),
    ...fontFamilyTemplate.util(tokens),
    ...fontWeightTemplate.util(tokens),
    ...fontVariantTemplate.util(tokens),
    ...spaceTemplate.util(tokens),
    ...sizeTemplate.util(tokens),
    ...remTemplate.util(tokens),
    ...pxTemplate.util(tokens),
    ...resetTemplate.util(tokens),
    ...responsiveTemplate.util(tokens)
  };
}
