/**
 * WCAG 2.2 contrast, for any CSS color chroma-js reads (hex, rgb(), hsl())
 * plus the `oklch(L C H)` strings the build writes.
 *
 * - 1.4.3 Contrast (Minimum), AA: 4.5:1 for text, 3:1 for large text.
 * - 1.4.6 Contrast (Enhanced), AAA: 7:1 for text, 4.5:1 for large text.
 * - 1.4.11 Non-text Contrast, AA: 3:1 for UI components and graphics.
 *
 * Large text is at least 18pt (24px), or 14pt (≈18.67px) and bold (700+).
 */
import chroma from "chroma-js";

const OKLCH = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.%]+\s*)?\)$/i;

/** A chroma color, or null when the string isn't a color. */
function parse(color: string): chroma.Color | null {
  const value = color.trim();
  const oklch = value.match(OKLCH);
  try {
    if (oklch) {
      const lightness = parseFloat(oklch[1]) / (oklch[2] ? 100 : 1);
      return chroma.oklch(lightness, parseFloat(oklch[3]), parseFloat(oklch[4]));
    }
    return chroma(value);
  } catch {
    return null;
  }
}

/** The contrast ratio of two colors, 1 to 21, to two decimals; null if either isn't a color. */
export function contrastRatio(a: string, b: string): number | null {
  const ca = parse(a);
  const cb = parse(b);
  if (!ca || !cb) return null;
  return Math.round(chroma.contrast(ca, cb) * 100) / 100;
}

/** WCAG's large text: 24px+, or 18.67px+ at weight 700+. */
export function isLargeText(px: number, weight = 400): boolean {
  return px >= 24 || (px >= 18.66 && weight >= 700);
}

export type ContrastGrade = {
  ratio: number;
  /** Whether the text counts as large (lower thresholds). */
  large: boolean;
  /** 1.4.3: 4.5:1, or 3:1 for large text. */
  aa: boolean;
  /** 1.4.6: 7:1, or 4.5:1 for large text. */
  aaa: boolean;
  /** 1.4.11: 3:1, for UI components and graphics (borders, icons, focus rings). */
  nonText: boolean;
  /** The ratio AA needs for this text size. */
  aaTarget: number;
  /** The ratio AAA needs for this text size. */
  aaaTarget: number;
};

/** How a foreground color does on a background, for text of this size and weight. */
export function gradeContrast(
  foreground: string,
  background: string,
  text: { px: number; weight?: number } = { px: 16 }
): ContrastGrade | null {
  const ratio = contrastRatio(foreground, background);
  if (ratio === null) return null;
  const large = isLargeText(text.px, text.weight);
  const aaTarget = large ? 3 : 4.5;
  const aaaTarget = large ? 4.5 : 7;
  return {
    ratio,
    large,
    aa: ratio >= aaTarget,
    aaa: ratio >= aaaTarget,
    nonText: ratio >= 3,
    aaTarget,
    aaaTarget
  };
}

/** Black or white, whichever contrasts more with `background`, and by how much. */
export function bestTextColor(
  background: string
): { color: "black" | "white"; ratio: number } | null {
  const onBlack = contrastRatio("#000000", background);
  const onWhite = contrastRatio("#ffffff", background);
  if (onBlack === null || onWhite === null) return null;
  return onBlack >= onWhite
    ? { color: "black", ratio: onBlack }
    : { color: "white", ratio: onWhite };
}

/** A hex string for a color (for `<input type="color">`), or null. */
export function toHex(color: string): string | null {
  return parse(color)?.hex("rgb") ?? null;
}
