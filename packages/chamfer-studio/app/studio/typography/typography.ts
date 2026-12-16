/**
 * Fonts and text styles for a theme, and how readable each style is. The
 * checks, and where they come from:
 *
 * - Line height: WCAG 1.4.8 (AAA) asks for 1.5 within paragraphs. Applied to
 *   body-sized text (under 24px); headings may be tighter, but under 1 lines
 *   collide.
 * - Size: WCAG sets no minimum. Common guidance: 16px for body text, and
 *   under 12px is hard for many people to read.
 * - Letter spacing: negative tracking on small text hurts legibility (large
 *   headings can take it).
 */
import {
  FONT_FALLBACKS,
  FONT_WEIGHTS,
  letterSpacingEm,
  type FontWeightName
} from "@chamfer-css/core/client";
import { isLargeText } from "@chamfer-css/core/color";
import { cssVarName } from "@chamfer-css/core/runtime";

import { worse, type ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";

export { FONT_FALLBACKS, FONT_WEIGHTS, letterSpacingEm, type FontWeightName };
export const WEIGHT_NAMES = Object.keys(FONT_WEIGHTS) as FontWeightName[];
export const GENERIC_FALLBACKS = Object.keys(FONT_FALLBACKS);

export type Font = { name: string; fallback?: string; weights: FontWeightName[] };
export type TextStyle = {
  font: string;
  weight: FontWeightName;
  size: number;
  lineHeight: number;
  letterSpacing?: number | string;
};
export type Typography = { font: Record<string, Font>; text: Record<string, TextStyle> };

/** Fonts and text styles for a theme: each entry is the theme's override over the default's. */
export function typographyOf(draft: TokensDraft, theme: string): Typography {
  const base = draft as {
    font?: Record<string, Partial<Font>>;
    text?: Record<string, Partial<TextStyle>>;
  };
  const override = (theme === "default" ? {} : (draft.themes?.[theme] ?? {})) as typeof base;
  const merge = <T>(a: Record<string, Partial<T>> = {}, b: Record<string, Partial<T>> = {}) => {
    const out: Record<string, T> = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      out[key] = { ...a[key], ...b[key] } as T;
    }
    return out;
  };
  return {
    font: merge<Font>(base.font, override.font),
    text: merge<TextStyle>(base.text, override.text)
  };
}

/** The CSS variables the build writes for a text style. */
export function textVars(prefix: string, name: string) {
  return {
    font: cssVarName(prefix, "text", name),
    letterSpacing: cssVarName(prefix, "text", `${name}-letter-spacing`)
  };
}

export const BODY_LINE_HEIGHT = 1.5;

export type TextGrade = {
  /** Large text by WCAG's measure (lower contrast targets, looser line-height rule). */
  large: boolean;
  /** ok: 16px+ (or large); small: 12–15px, fine for captions; tiny: under 12px. */
  size: "ok" | "small" | "tiny";
  /** Body-sized text at 1.5+; large text just needs 1+. */
  lineHeight: { pass: boolean; target: number };
  /** Negative letter spacing on text under 24px. */
  tightTracking: boolean;
};

export function gradeText(t: TextStyle): TextGrade {
  const large = isLargeText(t.size, FONT_WEIGHTS[t.weight] ?? 400);
  const target = t.size < 24 ? BODY_LINE_HEIGHT : 1;
  return {
    large,
    size: large || t.size >= 16 ? "ok" : t.size >= 12 ? "small" : "tiny",
    lineHeight: { pass: t.lineHeight >= target, target },
    tightTracking: t.size < 24 && letterSpacingEm(t.letterSpacing ?? 0) < 0
  };
}

/**
 * A Google Fonts stylesheet for a typeface in just the weights it loads, so
 * Studio can draw what tokens.json names. Families Google doesn't have just
 * fail to load; the preview then shows the fallback and says so.
 */
export function googleFontsHref(name: string, weights: FontWeightName[]): string {
  const numbers = [...new Set(weights.map((w) => FONT_WEIGHTS[w]))].sort((a, b) => a - b);
  const family = encodeURIComponent(name.trim()).replaceAll("%20", "+");
  const axis = numbers.length > 0 ? `:wght@${numbers.join(";")}` : "";
  return `https://fonts.googleapis.com/css2?family=${family}${axis}&display=swap`;
}

/**
 * Whether the browser can draw this typeface (installed, or loaded by the
 * page): text measured in it differs from the generic fallbacks. null on the
 * server.
 */
export function fontAvailable(name: string): boolean | null {
  if (typeof document === "undefined") return null;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return null;
  const sample = "mmmmmmmmmwwwwwww iiiiil 0123456789";
  const family = `"${name.replaceAll('"', "")}"`;
  return ["monospace", "serif", "sans-serif"].some((generic) => {
    context.font = `72px ${generic}`;
    const fallback = context.measureText(sample).width;
    context.font = `72px ${family}, ${generic}`;
    return context.measureText(sample).width !== fallback;
  });
}

// ---- edits (inside `update`) --------------------------------------------------

type Maps = { font?: Record<string, unknown>; text?: Record<string, { font?: string }> };

/** The draft and each theme, where fonts and text styles live. */
function maps(draft: TokensDraft): Maps[] {
  return [draft as Maps, ...(Object.values(draft.themes ?? {}) as Maps[])];
}

function renameKey(record: Record<string, unknown> | undefined, from: string, to: string) {
  if (!record || !(from in record)) return;
  const entries = Object.entries(record).map(([k, v]) => [k === from ? to : k, v] as const);
  for (const key of Object.keys(record)) delete record[key];
  for (const [key, value] of entries) record[key] = value;
}

/** Rename a font, its theme overrides, and every text style that uses it. */
export function renameFont(draft: TokensDraft, from: string, to: string) {
  const names = Object.keys(draft.font ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  for (const m of maps(draft)) {
    renameKey(m.font, from, to);
    for (const style of Object.values(m.text ?? {})) {
      if (style.font === from) style.font = to;
    }
  }
}

/** Rename a text style and its theme overrides. */
export function renameText(draft: TokensDraft, from: string, to: string) {
  const names = Object.keys(draft.text ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  for (const m of maps(draft)) renameKey(m.text, from, to);
}

/** Remove a font (text styles that use it are left to the diagnostics). */
export function removeFont(draft: TokensDraft, name: string) {
  for (const m of maps(draft)) delete m.font?.[name];
}

export function removeText(draft: TokensDraft, name: string) {
  for (const m of maps(draft)) delete m.text?.[name];
}

/** A name not in `names`: base, base-2, … */
export function freeName(names: string[], base: string): string {
  if (!names.includes(base)) return base;
  for (let i = 2; ; i++) if (!names.includes(`${base}-${i}`)) return `${base}-${i}`;
}

/** A text style's own checks, worst first: size, line height, tracking. */
export function textCheck(style: TextStyle): { status: ItemStatus; label: string } {
  const grade = gradeText(style);
  const problems: { status: ItemStatus; label: string }[] = [];
  if (grade.size === "small") problems.push({ status: "warning", label: "Small (captions)" });
  else if (grade.size !== "ok") problems.push({ status: "error", label: "Under 12px" });
  if (!grade.lineHeight.pass) {
    problems.push(
      grade.lineHeight.target === BODY_LINE_HEIGHT
        ? { status: "warning", label: `Line height under ${BODY_LINE_HEIGHT}` }
        : { status: "error", label: "Lines collide" }
    );
  }
  if (grade.tightTracking)
    problems.push({ status: "warning", label: "Tight tracking at this size" });
  const worst = problems.reduce<ItemStatus>((acc, p) => worse(acc, p.status), "ok");
  if (worst === "ok") {
    return { status: "ok", label: `${grade.large ? "Large text" : "Body size"}, line height OK` };
  }
  return {
    status: worst,
    label: problems
      .filter((p) => p.status === worst)
      .map((p) => p.label)
      .join("; ")
  };
}
