/**
 * Never executed, only typechecked (`yarn test`). What an app writes. Each `@ts-expect-error` is a mistake the types must
 * catch: the typecheck fails if any of them stops being an error.
 */
import { createTheme } from "@chamfer-css/core/theme";

import {
  makeColor,
  makeFontFamily,
  makeFontVariant,
  makeFontWeight,
  makeLightDark,
  makePx,
  makeRem,
  makeReset,
  makeSemanticColor,
  makeSize,
  makeVisuallyHidden,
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

export const typography = `
  ${makeFontVariant("heading")};
  font-family: ${makeFontFamily("source-sans-3")};
  font-weight: ${makeFontWeight("source-sans-3-bold")};
  height: ${makeSize("button")};
  min-height: ${makeSize("input", { unit: "px" })};
  color: ${makeSemanticColor("text")};
  border-color: ${makeSemanticColor("interactive", { opacity: 0.5 })};
  background: ${makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])};
  margin: ${makeRem(24)} ${makePx(2)};
  ${makeReset("button")}
  .label { ${makeVisuallyHidden({ focusable: true })} }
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
// @ts-expect-error: no "caption" font variant
makeFontVariant("caption");
// @ts-expect-error: letter-spacing companions aren't variants
makeFontVariant("body-letter-spacing");
// @ts-expect-error: no such family
makeFontFamily("inter");
// @ts-expect-error: source-sans-3 has no thin style
makeFontWeight("source-sans-3-thin");
// @ts-expect-error: sizes are button | input
makeSize("card");
// @ts-expect-error: no "danger" semantic role
makeSemanticColor("danger");
// @ts-expect-error: makeLightDark colors are typed too
makeLightDark("neutral-50", "tertiary");
// @ts-expect-error: no reset for "table"
makeReset("table");

// ---- a second design system in the same app --------------------------------
const acme = createTheme({
  prefix: "acme",
  // Only what acme has: missing built-in namespaces are empty
  tokens: { color: { brand: "#f60" } }
});
export const acmeBrand = acme.utils.makeColor("brand");
// @ts-expect-error: acme has no "primary"; documints' colors don't leak in
acme.utils.makeColor("primary");
// @ts-expect-error: documints has no "brand"
makeColor("brand");
// @ts-expect-error: acme has no fonts, so makeFontFamily accepts nothing
acme.utils.makeFontFamily("source-sans-3");
// @ts-expect-error: acme never added makeRadius
void acme.utils.makeRadius;
