/**
 * Space steps and sizes as the live build made them (read back from the CSS,
 * so theme overrides apply), and how sizes do as targets people tap or click.
 *
 * - WCAG 2.5.8 Target Size (Minimum), AA: 24×24 CSS px, or smaller with
 *   enough space around it that a 24px circle on each target touches no
 *   other target or circle.
 * - WCAG 2.5.5 Target Size (Enhanced), AAA: 44×44 CSS px.
 */
import { cssVarName } from "@chamfer-css/core/runtime";

import { varsForTheme } from "../css-vars";
import type { ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";

export const TARGET_AA = 24;
export const TARGET_AAA = 44;

export type PxToken = {
  /** The token: "8" for a space step, "button" for a size. */
  name: string;
  px: number;
  /** The variables the build writes for it, in px and rem. */
  pxVar: string;
  remVar: string;
};

/** Each `<name>-px` variable of a util, with its px value. */
function pxTokens(rootCss: string, prefix: string, util: string, theme: string): PxToken[] {
  const start = cssVarName(prefix, util, "");
  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(start) && name.endsWith("-px"))
    .map(({ name, value }) => {
      const token = name.slice(start.length, -"-px".length);
      return {
        name: token,
        px: parseFloat(value),
        pxVar: name,
        remVar: cssVarName(prefix, util, `${token}-rem`)
      };
    });
}

export const spaceSteps = (rootCss: string, prefix: string, theme: string) =>
  pxTokens(rootCss, prefix, "space", theme);

export const sizeTokens = (rootCss: string, prefix: string, theme: string) =>
  pxTokens(rootCss, prefix, "size", theme);

/** base.grid and base.fontSize for a theme (its override over the default's). */
export function baseOf(draft: TokensDraft, theme: string): { grid: number; fontSize: number } {
  const override =
    theme === "default"
      ? undefined
      : (draft.themes?.[theme] as { base?: { grid?: number; fontSize?: number } } | undefined)
          ?.base;
  return {
    grid: override?.grid ?? draft.base?.grid ?? 4,
    fontSize: override?.fontSize ?? draft.base?.fontSize ?? 16
  };
}

export type TargetGrade = {
  /** 2.5.8 without needing space around it. */
  aa: boolean;
  /** 2.5.5. */
  aaa: boolean;
  /**
   * Under 24px: the gap two of these side by side need for their 24px
   * circles not to overlap (24 − size), and the smallest space step that
   * gives it, if any does.
   */
  spacing?: { needed: number; step: number | undefined };
};

export function gradeTarget(px: number, steps: number[]): TargetGrade {
  const aa = px >= TARGET_AA;
  if (aa) return { aa, aaa: px >= TARGET_AAA };
  const needed = TARGET_AA - px;
  const step = [...steps].sort((a, b) => a - b).find((s) => s >= needed);
  return { aa, aaa: false, spacing: { needed, step } };
}

export const onGrid = (px: number, grid: number) => px % grid === 0;

// ---- edits (inside `update`) --------------------------------------------------

type PxMap = Record<string, number>;
/** tokens.json sections that are a flat map of names to px. */
export type PxSection = "size" | "breakpoint" | "radius";

/** The section's top-level map and each theme's overrides of it. */
function pxMaps(draft: TokensDraft, key: PxSection): PxMap[] {
  const found: PxMap[] = [];
  if (draft[key]) found.push(draft[key] as PxMap);
  for (const theme of Object.values(draft.themes ?? {}) as Partial<Record<PxSection, unknown>>[]) {
    const map = theme[key];
    if (map && typeof map === "object") found.push(map as PxMap);
  }
  return found;
}

/** Rename an entry and its theme overrides, keeping its place. Does nothing if `to` is taken. */
export function renamePx(draft: TokensDraft, key: PxSection, from: string, to: string) {
  const names = Object.keys(draft[key] ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  for (const map of pxMaps(draft, key)) {
    if (!(from in map)) continue;
    const entries = Object.entries(map).map(([k, v]) => [k === from ? to : k, v] as const);
    for (const name of Object.keys(map)) delete map[name];
    for (const [name, value] of entries) map[name] = value;
  }
}

export function removePx(draft: TokensDraft, key: PxSection, name: string) {
  for (const map of pxMaps(draft, key)) delete map[name];
}

/** `base`, or `base-2`, `base-3`… whichever isn't taken. */
export function freePxName(draft: TokensDraft, key: PxSection, base: string): string {
  const names = new Set(Object.keys(draft[key] ?? {}));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base}-${i}`)) return `${base}-${i}`;
}

export const renameSize = (draft: TokensDraft, from: string, to: string) =>
  renamePx(draft, "size", from, to);
export const removeSize = (draft: TokensDraft, name: string) => removePx(draft, "size", name);
export const freeSizeName = (draft: TokensDraft, base = "size") => freePxName(draft, "size", base);

/** A size's own check: big enough to tap, and on the grid. */
export function sizeCheck(
  px: number,
  grid: number,
  steps: number[]
): { status: ItemStatus; label: string } {
  if (!onGrid(px, grid)) return { status: "error", label: `Off the ${grid}px grid` };
  const grade = gradeTarget(px, steps);
  if (grade.aaa) return { status: "ok", label: `Target ${TARGET_AAA}px+ (AAA)` };
  if (grade.aa)
    return { status: "warning", label: `Target ${TARGET_AA}px+ (AA), under ${TARGET_AAA}px` };
  return { status: "error", label: `Under the ${TARGET_AA}px target minimum` };
}
