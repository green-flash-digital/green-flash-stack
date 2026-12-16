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

type Sizes = Record<string, number>;

/** The top-level sizes and each theme's overrides. */
function sizeMaps(draft: TokensDraft): Sizes[] {
  const found: Sizes[] = [];
  if (draft.size) found.push(draft.size);
  for (const theme of Object.values(draft.themes ?? {}) as { size?: unknown }[]) {
    if (theme.size && typeof theme.size === "object") found.push(theme.size as Sizes);
  }
  return found;
}

/** Rename a size and its theme overrides, keeping its place. Does nothing if `to` is taken. */
export function renameSize(draft: TokensDraft, from: string, to: string) {
  const names = Object.keys(draft.size ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  for (const sizes of sizeMaps(draft)) {
    if (!(from in sizes)) continue;
    const entries = Object.entries(sizes).map(([k, v]) => [k === from ? to : k, v] as const);
    for (const key of Object.keys(sizes)) delete sizes[key];
    for (const [key, value] of entries) sizes[key] = value;
  }
}

export function removeSize(draft: TokensDraft, name: string) {
  for (const sizes of sizeMaps(draft)) delete sizes[name];
}

export function freeSizeName(draft: TokensDraft, base = "size"): string {
  const names = new Set(Object.keys(draft.size ?? {}));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base}-${i}`)) return `${base}-${i}`;
}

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
