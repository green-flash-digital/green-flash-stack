/**
 * Never executed, only typechecked (`yarn test`), after `yarn test` builds
 * ./.chamfer and ../acme/.chamfer with the real `chamfer build` code path.
 * What an app writes. Each `@ts-expect-error` is a mistake the types must
 * catch: the typecheck fails if any of them stops being an error.
 */
import { defineUtil } from "@chamfer-css/core";

import {
  makeColor as makeAcmeColor,
  makeFontFamily as makeAcmeFontFamily
} from "../acme/.chamfer/_generated/index.js";
import {
  makeColor,
  makeContainer,
  makeContainerQuery,
  makeDuration,
  makeEasing,
  makeElevation,
  makeFocusRing,
  makeFontFamily,
  makeFontWeight,
  makeGutter,
  makeText,
  makeTransition,
  makeLayer,
  makeLayout,
  makeLightDark,
  makePx,
  makeRadius,
  makeRem,
  makeReset,
  makeResponsive,
  makeSemanticColor,
  makeSize,
  makeSpace,
  makeTruncate,
  makeVisuallyHidden,
  themes
} from "./.chamfer/_generated/index.js";
import type { Theme, Token } from "./.chamfer/_generated/tokens.js";

export const button = `
  padding: ${makeSpace(8)} ${makeSpace(16, { unit: "px" })};
  background: ${makeColor("primary")};
  color: ${makeColor("primary-50", { opacity: 0.8 })};
  border-color: ${makeColor("accent-dark")} ${makeColor("brand-ink")};
  border-radius: ${makeRadius("md")};
  box-shadow: ${makeElevation("low")};
  max-width: ${makeLayout("max-width")};
  ${makeTruncate()}
  &:focus-visible { ${makeFocusRing()} }
  .row:focus-visible { ${makeFocusRing({ inset: true })} }
  ${makeResponsive({ from: "tablet", to: "ultra-wide" })} { ${makeTruncate(2)} }
`;

export const card = `
  ${makeContainer("card")}
  position: sticky;
  z-index: ${makeLayer("sticky")};
  ${makeContainerQuery({ name: "card", from: "md" })} { .title { ${makeText("heading")}; } }
  ${makeContainerQuery({ name: "sidebar", from: "sm", to: "lg" })} { display: none; }
  transition: ${makeTransition(["opacity", "transform"], "base", "standard")};
  animation: fade-in ${makeDuration("slow")} ${makeEasing("enter")};
`;

export const typography = `
  ${makeText("heading")};
  font-family: ${makeFontFamily("mono")};
  font-weight: ${makeFontWeight("semi-bold")};
  height: ${makeSize("button")};
  min-height: ${makeSize("input", { unit: "px" })};
  color: ${makeSemanticColor("text")};
  border-color: ${makeSemanticColor("interactive", { opacity: 0.5 })};
  background: ${makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }])};
  margin: ${makeRem(24)} ${makePx(2)};
  ${makeReset("button")}
  .label { ${makeVisuallyHidden({ focusable: true })} }
`;

// Token names are plain types, for your own utils
export const radius: Token<"radius"> = "full";
export const role: Token<"semantic"> = "surface";

// ---- mistakes the types catch ---------------------------------------------
// @ts-expect-error: 10 isn't a step in documints' space scale (4, 8 … 40)
makeSpace(10);
// @ts-expect-error: no "tertiary" color
makeColor("tertiary");
// @ts-expect-error: "background" has no variants in tokens.json
makeColor("background-50");
// @ts-expect-error: accent's variants are named: light | dark
makeColor("accent-50");
// @ts-expect-error: no "popover" layer
makeLayer("popover");
// @ts-expect-error: radius (tokens.json radius) is sm | md | lg | full
makeRadius("xl");
// @ts-expect-error: elevation is low | high
makeElevation("mid");
// @ts-expect-error: layout is header-height | max-width
makeLayout("footer-height");
// @ts-expect-error: breakpoint names come from tokens.json
makeResponsive({ from: "phablet" });
// @ts-expect-error: container names come from tokens.json
makeContainer("main");
// @ts-expect-error: …and so do container widths
makeContainerQuery({ name: "card", from: "xl" });
// @ts-expect-error: a container query names its container
makeContainerQuery({ from: "md" });
// @ts-expect-error: durations are fast | base | slow
makeDuration("medium");
// @ts-expect-error: no "bounce" easing
makeEasing("bounce");
// @ts-expect-error: makeTransition's duration and easing are typed
makeTransition("opacity", "base", "bounce");
// @ts-expect-error: the ring's color is in tokens.json, not an argument
makeFocusRing("primary");
// @ts-expect-error: makeGutter (a toData util) takes a number of grid steps
makeGutter("2");
// @ts-expect-error: makeTruncate takes a line count
makeTruncate("2");
// @ts-expect-error: no "caption" text style
makeText("caption");
// @ts-expect-error: letter-spacing companions aren't text styles
makeText("body-letter-spacing");
// @ts-expect-error: fonts are named by role (sans | mono), not typeface
makeFontFamily("inter");
// @ts-expect-error: no font is loaded in thin
makeFontWeight("thin");
// @ts-expect-error: sizes are button | input
makeSize("card");
// @ts-expect-error: no "danger" semantic role
makeSemanticColor("danger");
// @ts-expect-error: makeLightDark colors are typed too
makeLightDark("neutral-50", "tertiary");
// @ts-expect-error: no reset for "table"
makeReset("table");
// @ts-expect-error: not a radius
export const notRadius: Token<"radius"> = "xl";

// ---- defineUtil's own rules --------------------------------------------------
defineUtil({
  name: "bad",
  toVars: () => ({}),
  // @ts-expect-error: a util must return a string
  toUtil: () => () => 4
});
defineUtil({
  name: "bad",
  // @ts-expect-error: no such tokens.json value
  toVars: (config) => ({ size: config.base.lineHeight }),
  toUtil: () => () => ""
});
defineUtil({
  name: "bad",
  toVars: () => ({ thin: "1px" }),
  toUtil:
    (_vars, { cssVar }) =>
    () =>
      // @ts-expect-error: cssVar only takes what toVars returned (when its names are written out)
      cssVar("huge")
});

// ---- a second design system in the same app --------------------------------
export const acmeBrand = makeAcmeColor("brand");
// @ts-expect-error: acme has no "primary"; documints' colors don't leak in
makeAcmeColor("primary");
// @ts-expect-error: documints has no "brand-50"
makeColor("brand-50");
// @ts-expect-error: acme has no fonts, so makeFontFamily accepts nothing
makeAcmeFontFamily("sans");

// ---- themes -------------------------------------------------------------------
export const glass: Theme = "glass";
export const allThemes: readonly Theme[] = themes;
// @ts-expect-error: there's no "neon" theme in tokens.json
export const neon: Theme = "neon";
