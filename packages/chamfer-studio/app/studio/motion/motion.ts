/**
 * Motion (tokens.json `motion`): durations in ms and easings (timing
 * functions), for makeDuration, makeEasing and makeTransition. Themeable,
 * so the preview reads them from the build. Under prefers-reduced-motion the
 * build drops every duration to 0.01ms; the checks here are about feel.
 */
import { cssVarName } from "@chamfer-css/core/runtime";

import { varsForTheme } from "../css-vars";
import type { ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";

export type Motion = { duration: Record<string, number>; easing: Record<string, string> };
export type DurationToken = { name: string; ms: number; cssVar: string };
export type EasingToken = { name: string; value: string; cssVar: string };
type Check = { status: ItemStatus; label: string };

/** What the build writes for every duration under reduced motion. */
export const REDUCED = "0.01ms";
/** Past this, UI motion starts to feel like waiting. */
export const SLUGGISH_MS = 700;

export function motionOf(draft: TokensDraft): Motion {
  const motion = (draft as { motion?: Partial<Motion> }).motion;
  return { duration: motion?.duration ?? {}, easing: motion?.easing ?? {} };
}

// ---- from the build -----------------------------------------------------------

function tokensOf(rootCss: string, prefix: string, theme: string, util: string) {
  const start = cssVarName(prefix, util, "");
  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(start))
    .map(({ name, value }) => ({ name: name.slice(start.length), cssVar: name, value }));
}

export const durationTokens = (rootCss: string, prefix: string, theme: string): DurationToken[] =>
  tokensOf(rootCss, prefix, theme, "duration").map(({ name, cssVar, value }) => ({
    name,
    cssVar,
    ms: parseFloat(value)
  }));

export const easingTokens = (rootCss: string, prefix: string, theme: string): EasingToken[] =>
  tokensOf(rootCss, prefix, theme, "easing");

// ---- curves ---------------------------------------------------------------------

export type Bezier = [x1: number, y1: number, x2: number, y2: number];

/** The CSS keywords as the curves they stand for. */
const KEYWORDS: Record<string, Bezier> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1]
};

/** A keyword or cubic-bezier() as its four numbers; undefined for linear(…) and steps(…). */
export function bezierOf(value: string): Bezier | undefined {
  const v = value.trim();
  if (KEYWORDS[v]) return KEYWORDS[v];
  const match = /^cubic-bezier\(([^)]*)\)$/.exec(v);
  const numbers = match?.[1].split(",").map(Number);
  return numbers?.length === 4 && numbers.every(Number.isFinite) ? (numbers as Bezier) : undefined;
}

/** Points along the curve (t from 0 to 1), for drawing it: [time, progress]. */
export function curvePoints([x1, y1, x2, y2]: Bezier, steps = 32): [number, number][] {
  const at = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [at(t, x1, x2), at(t, y1, y2)];
  });
}

// ---- checks ---------------------------------------------------------------------

/** Common duration names, quickest first; names on the same rank are synonyms. */
const SCALE: string[][] = [
  ["instant"],
  ["fastest"],
  ["faster"],
  ["fast", "quick", "short"],
  ["base", "normal", "medium", "default"],
  ["slow", "long"],
  ["slower"],
  ["slowest"]
];
const rankOf = (name: string) => SCALE.findIndex((names) => names.includes(name));

/**
 * A duration's own check: not so long it feels like waiting, and in order
 * with the other common names (fast shorter than base shorter than slow).
 */
export function durationCheck(name: string, ms: number, durations: DurationToken[]): Check {
  const rank = rankOf(name);
  if (rank >= 0) {
    // The nearest name that should be quicker but isn't
    const quicker = durations
      .filter((d) => {
        const r = rankOf(d.name);
        return r >= 0 && r < rank && d.ms > ms;
      })
      .sort((a, b) => rankOf(b.name) - rankOf(a.name))[0];
    if (quicker)
      return {
        status: "warning",
        label: `Shorter than ${quicker.name} (${quicker.ms}ms), which should be quicker`
      };
  }
  if (ms > SLUGGISH_MS)
    return {
      status: "warning",
      label: `Over ${SLUGGISH_MS}ms: UI motion this long feels like waiting`
    };
  if (ms === 0) return { status: "ok", label: "Instant: nothing animates" };
  return { status: "ok", label: `${ms}ms` };
}

/** What an easing feels like, from its curve. Invalid ones are the build's to report. */
export function easingCheck(value: string): Check {
  const v = value.trim();
  if (v.startsWith("steps(") || v === "step-start" || v === "step-end")
    return { status: "ok", label: "Steps: jumps, no motion between" };
  if (v.startsWith("linear(")) return { status: "ok", label: "A custom linear() curve" };
  const bezier = bezierOf(v);
  if (!bezier) return { status: "ok", label: v };
  const [, y1, , y2] = bezier;
  if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1)
    return { status: "ok", label: "Overshoots: springy, use sparingly" };
  // Ahead of or behind a steady pace, a quarter and three quarters of the way in
  const early = progressAt(bezier, 0.25) - 0.25;
  const late = progressAt(bezier, 0.75) - 0.75;
  const near = (n: number) => Math.abs(n) < 0.03;
  if (near(early) && near(late))
    return { status: "ok", label: "Linear: steady, mechanical for movement" };
  if (early > 0 && late >= -0.03) return { status: "ok", label: "Eases out: for things arriving" };
  if (late < 0 && early <= 0.03) return { status: "ok", label: "Eases in: for things leaving" };
  return { status: "ok", label: "Eases in and out: for things moving on screen" };
}

/** How far along a curve is at `time` (0 to 1), read off sampled points. */
function progressAt(bezier: Bezier, time: number): number {
  const points = curvePoints(bezier, 200);
  const i = points.findIndex(([x]) => x >= time);
  if (i <= 0) return points[Math.max(i, 0)][1];
  const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
  return x1 === x0 ? y1 : y0 + ((time - x0) / (x1 - x0)) * (y1 - y0);
}

// ---- edits (inside `update`) ------------------------------------------------------

type Kind = "duration" | "easing";
type Map = Record<string, unknown>;

/** `motion.<kind>` and each theme's override of it. */
function maps(draft: TokensDraft, kind: Kind, create = false): Map[] {
  const d = draft as { motion?: Partial<Record<Kind, Map>>; themes?: Record<string, unknown> };
  if (create) {
    d.motion ??= {};
    d.motion[kind] ??= {};
  }
  const found: Map[] = d.motion?.[kind] ? [d.motion[kind]] : [];
  for (const theme of Object.values(d.themes ?? {}) as { motion?: Partial<Record<Kind, Map>> }[]) {
    const map = theme?.motion?.[kind];
    if (map && typeof map === "object") found.push(map);
  }
  return found;
}

export function setMotion(draft: TokensDraft, kind: Kind, name: string, value: number | string) {
  maps(draft, kind, true)[0][name] = value;
}

/** Rename an entry and its theme overrides, keeping its place. Does nothing if `to` is taken. */
export function renameMotion(draft: TokensDraft, kind: Kind, from: string, to: string) {
  const [own] = maps(draft, kind);
  if (!own || from === to || !(from in own) || to in own) return;
  for (const map of maps(draft, kind)) {
    if (!(from in map)) continue;
    const entries = Object.entries(map).map(([k, v]) => [k === from ? to : k, v] as const);
    for (const name of Object.keys(map)) delete map[name];
    for (const [name, value] of entries) map[name] = value;
  }
}

export function removeMotion(draft: TokensDraft, kind: Kind, name: string) {
  for (const map of maps(draft, kind)) delete map[name];
}

/** The first of `names` not taken, else `<kind>-2`, `<kind>-3`… */
export function freeMotionName(taken: string[], names: string[], kind: Kind): string {
  const free = names.find((n) => !taken.includes(n));
  if (free) return free;
  for (let i = 2; ; i++) if (!taken.includes(`${kind}-${i}`)) return `${kind}-${i}`;
}

/** Suggested durations, quickest first, with their ms. */
export const DURATION_PRESETS: [string, number][] = [
  ["fast", 120],
  ["base", 200],
  ["slow", 320],
  ["slower", 480]
];

/** Suggested easings: a name, its curve, and when to use it. */
export const EASING_PRESETS: [string, string, string][] = [
  ["standard", "cubic-bezier(0.2, 0, 0, 1)", "moving on screen"],
  ["enter", "cubic-bezier(0, 0, 0, 1)", "arriving"],
  ["exit", "cubic-bezier(0.3, 0, 1, 1)", "leaving"],
  ["linear", "linear", "progress, spinners"]
];
