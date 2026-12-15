/**
 * Never executed, only typechecked (`yarn test`). What an app writes. Each `@ts-expect-error` is a mistake the types must
 * catch: the typecheck fails if any of them stops being an error.
 */
import { createTheme } from "@chamfer-css/core/theme";

import {
  makeColor,
  makeCustom,
  makeElevation,
  makeFocusRing,
  makeRadius,
  makeResponsive,
  makeSpace,
  makeTruncate,
  theme
} from "./.chamfer/theme.js";

export const button = `
  padding: ${makeSpace(8)} ${makeSpace(16, { unit: "px" })};
  background: ${makeColor("primary")};
  color: ${makeColor("primary-50", { opacity: 0.8 })};
  border-radius: ${makeRadius("md")};
  box-shadow: ${makeElevation("low")};
  max-width: ${makeCustom("layout-max-width")};
  ${makeTruncate()}
  &:focus-visible { ${makeFocusRing("secondary", "lg")} }
  ${makeResponsive({ from: "tablet", to: "desktop" })} { ${makeTruncate(2)} }
`;

// Values are typed too, not just names.
export const sm: "4px" = theme.tokens.radius.sm;
export const tablet: "768px" = theme.tokens.breakpoint.tablet;

// ---- mistakes the types catch ---------------------------------------------
// @ts-expect-error: 10 isn't a step in documints' space scale (4, 8 … 40)
makeSpace(10);
// @ts-expect-error: no "tertiary" color
makeColor("tertiary");
// @ts-expect-error: "background" has no variants in tokens.json
makeColor("background-50");
// @ts-expect-error: radius (from tokens.json scales) is sm | md | lg | full
makeRadius("xl");
// @ts-expect-error: elevation (added in theme.ts) is low | high
makeElevation("mid");
// @ts-expect-error: breakpoint names come from tokens.json
makeResponsive({ from: "phablet" });
// @ts-expect-error: no such custom token
makeCustom("layout-footer-height");
// @ts-expect-error: the shared util is typed by this theme's colors…
makeFocusRing("tertiary", "md");
// @ts-expect-error: …and its radii
makeFocusRing("primary", "xl");
// @ts-expect-error: makeTruncate takes a line count
makeTruncate("2");

// ---- a second design system in the same app --------------------------------
const acme = createTheme({
  prefix: "acme",
  tokens: {
    color: { brand: "#f60" },
    space: { "4-px": "4px", "4-rem": "0.25rem" },
    breakpoint: {},
    custom: {}
  }
});
export const acmeBrand = acme.utils.makeColor("brand");
// @ts-expect-error: acme has no "primary"; documints' colors don't leak in
acme.utils.makeColor("primary");
// @ts-expect-error: documints has no "brand"
makeColor("brand");
// @ts-expect-error: acme never added makeRadius
void acme.utils.makeRadius;
