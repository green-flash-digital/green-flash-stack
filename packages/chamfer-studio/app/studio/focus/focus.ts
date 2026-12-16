/**
 * The focus ring (tokens.json `focusRing`): one outline, its color a
 * semantic role or a palette color. Themeable, so the preview reads it from
 * the build. The checks match the build's: a real color, 3:1 against every
 * surface role in both modes (WCAG 1.4.11, AA), 2px or more (2.4.13, AAA).
 */
import { gradeContrast } from "@chamfer-css/core/color";
import {
  cssVarName,
  FOCUS_RING_MIN_CONTRAST,
  FOCUS_RING_MIN_WIDTH
} from "@chamfer-css/core/runtime";

import { valueInMode } from "../color/palette";
import type { ItemStatus } from "../editor/item-status";
import { MODES, type SemanticRole } from "../semantic/semantic";
import type { TokensDraft } from "../studio.compile";
import type { ColorMode } from "../studio.context";

export { FOCUS_RING_MIN_CONTRAST, FOCUS_RING_MIN_WIDTH };

export type FocusRingConfig = { color: string; width: number; offset: number };
type Check = { status: ItemStatus; label: string };

export const DEFAULT_WIDTH = 2;
export const DEFAULT_OFFSET = 2;

type RingInput = { color?: string; width?: number; offset?: number };

/** The ring for a theme: the theme's override over the default's; undefined if there's none. */
export function focusRingOf(draft: TokensDraft, theme: string): FocusRingConfig | undefined {
  const base = (draft as { focusRing?: RingInput }).focusRing;
  const override =
    theme === "default"
      ? undefined
      : (draft.themes?.[theme] as { focusRing?: RingInput } | undefined)?.focusRing;
  if (!base && !override) return undefined;
  const merged = { ...base, ...override };
  return {
    color: merged.color ?? "",
    width: merged.width ?? DEFAULT_WIDTH,
    offset: merged.offset ?? DEFAULT_OFFSET
  };
}

/** The build's variables for the ring, to paint with: `outline: …`. */
export function ringVars(prefix: string) {
  const v = (token: string) => `var(${cssVarName(prefix, "focusRing", token)})`;
  return { color: v("color"), width: v("width"), offset: v("offset") };
}

/** Roles something else is drawn on: the surfaces a ring sits on. */
export const surfacesOf = (roles: SemanticRole[]) =>
  roles.filter((r) => roles.some((other) => other.on === r.name));

/** The ring's color value in a mode, from the role or palette color it names. */
export function ringColorIn(
  color: string,
  mode: ColorMode,
  roles: SemanticRole[],
  palette: Record<ColorMode, { token: string; value: string }[]>
): { token: string; value: string } | undefined {
  const role = roles.find((r) => r.name === color);
  if (role) {
    const side = role[mode];
    return side.token && side.value ? { token: side.token, value: side.value } : undefined;
  }
  const swatch = palette[mode].find((s) => s.token === color);
  return swatch ? { token: swatch.token, value: valueInMode(swatch.value, mode) } : undefined;
}

export type RingContrast = { mode: ColorMode; surface: string; ratio: number; pass: boolean };

/** The ring against every surface, in both modes. */
export function ringContrasts(
  color: string,
  roles: SemanticRole[],
  palette: Record<ColorMode, { token: string; value: string }[]>
): RingContrast[] {
  return MODES.flatMap((mode) => {
    const ring = ringColorIn(color, mode, roles, palette);
    return surfacesOf(roles).flatMap((surface) => {
      const bg = surface[mode].value;
      const grade = ring && bg ? gradeContrast(ring.value, bg) : null;
      return grade
        ? [{ mode, surface: surface.name, ratio: grade.ratio, pass: grade.nonText }]
        : [];
    });
  });
}

/** The ring's own check, worst first: no color, too little contrast, too thin. */
export function focusRingCheck(
  ring: FocusRingConfig,
  roles: SemanticRole[],
  palette: Record<ColorMode, { token: string; value: string }[]>
): Check {
  if (!ring.color || !MODES.every((m) => ringColorIn(ring.color, m, roles, palette)))
    return { status: "error", label: `"${ring.color}" isn't a role or a color` };
  const contrasts = ringContrasts(ring.color, roles, palette);
  const failing = contrasts.find((c) => !c.pass);
  if (failing)
    return {
      status: "error",
      label: `${failing.ratio}:1 on ${failing.surface} in ${failing.mode} mode; needs ${FOCUS_RING_MIN_CONTRAST}:1`
    };
  if (ring.width < FOCUS_RING_MIN_WIDTH)
    return { status: "warning", label: `${ring.width}px; ${FOCUS_RING_MIN_WIDTH}px meets AAA` };
  if (contrasts.length === 0)
    return {
      status: "unchecked",
      label: "No surfaces to check against: draw a role on another (text on surface)"
    };
  return { status: "ok", label: `3:1 on every surface in both modes, ${ring.width}px` };
}

// ---- edits (inside `update`) ------------------------------------------------------

export function setFocusRing(draft: TokensDraft, change: RingInput) {
  const d = draft as { focusRing?: RingInput };
  d.focusRing = { width: DEFAULT_WIDTH, offset: DEFAULT_OFFSET, ...d.focusRing, ...change };
}

export function removeFocusRing(draft: TokensDraft) {
  delete (draft as { focusRing?: RingInput }).focusRing;
  for (const theme of Object.values(draft.themes ?? {}) as { focusRing?: RingInput }[]) {
    if (theme) delete theme.focusRing;
  }
}

/** A sensible first color: a role named like focus or interactive, else the first role. */
export function suggestedRingColor(roles: SemanticRole[], colors: string[]): string {
  const named = ["focus", "focus-ring", "interactive", "accent", "primary", "link"];
  const found = named.find((n) => roles.some((r) => r.name === n));
  const surfaces = surfacesOf(roles);
  const notSurface = roles.find((r) => !surfaces.includes(r) && !r.on);
  return found ?? notSurface?.name ?? colors.find((c) => c === "primary") ?? colors[0] ?? "";
}
