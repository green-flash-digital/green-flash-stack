/**
 * Breakpoints as the live build made them (read back from the CSS, so theme
 * overrides and the defaults apply), the ranges between them, and what people
 * who zoom in get.
 *
 * - WCAG 1.4.10 Reflow (AA): content works at 320 CSS px wide without
 *   scrolling sideways. That's a 1280px screen at 400% zoom: zooming shrinks
 *   the viewport in CSS px, so people who zoom get the narrow layouts.
 * - Media queries in px follow zoom but not the browser's text-size setting.
 */
import { cssVarName } from "@chamfer-css/core/runtime";

import { varsForTheme } from "../css-vars";
import type { ItemStatus } from "../editor/item-status";

export const REFLOW_WIDTH = 320;
/** The screen the reflow width comes from: 1280px at 400% zoom. */
export const REFERENCE_SCREEN = 1280;
export const ZOOM_LEVELS = [100, 200, 300, 400];

export type Breakpoint = { name: string; px: number };

/** Each breakpoint in `theme`, narrowest first. */
export function breakpointTokens(rootCss: string, prefix: string, theme: string): Breakpoint[] {
  const start = cssVarName(prefix, "breakpoint", "");
  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(start))
    .map(({ name, value }) => ({ name: name.slice(start.length), px: parseFloat(value) }))
    .filter((b) => Number.isFinite(b.px))
    .sort((a, b) => a.px - b.px);
}

export type Range = {
  /** The breakpoint the range starts at; undefined below the first. */
  from: Breakpoint | undefined;
  /** The next breakpoint, where the range ends (exclusive). */
  to: Breakpoint | undefined;
  min: number;
  /** Inclusive; undefined for the widest range. */
  max: number | undefined;
};

/** The layouts the breakpoints make: below the first, then from each to the next. */
export function ranges(breakpoints: Breakpoint[]): Range[] {
  const sorted = [...breakpoints].sort((a, b) => a.px - b.px);
  const first = sorted[0];
  const below: Range = {
    from: undefined,
    to: first,
    min: 0,
    max: first ? first.px - 1 : undefined
  };
  return [
    below,
    ...sorted.map((from, i) => {
      const to = sorted[i + 1];
      return { from, to, min: from.px, max: to ? to.px - 1 : undefined };
    })
  ];
}

/** The range a viewport `width` (CSS px) falls in. */
export function rangeAt(all: Range[], width: number): Range | undefined {
  return all.find((r) => width >= r.min && (r.max === undefined || width <= r.max));
}

/** `makeResponsive({ from: "tablet", to: "laptop" })`, as the code you'd write for a range. */
export function responsiveCall(range: Range): string {
  const parts = [
    range.from && `from: "${range.from.name}"`,
    range.to && `to: "${range.to.name}"`
  ].filter(Boolean);
  return `makeResponsive({ ${parts.join(", ")} })`;
}

/** The media query makeResponsive writes for a range. */
export function mediaQuery(range: Range): string {
  const min = range.from ? `(min-width: ${range.from.px}px)` : undefined;
  const max = range.to ? `(max-width: ${range.to.px - 1}px)` : undefined;
  return `@media ${[min, max].filter(Boolean).join(" and ")}`;
}

/** A breakpoint's own check: another breakpoint at the same width means one never applies alone. */
export function breakpointCheck(
  name: string,
  px: number,
  all: Breakpoint[]
): { status: ItemStatus; label: string } {
  const same = all.filter((b) => b.name !== name && b.px === px).map((b) => b.name);
  if (same.length > 0) {
    return { status: "warning", label: `Same width as ${same.join(", ")}` };
  }
  return { status: "ok", label: `From ${px}px` };
}
