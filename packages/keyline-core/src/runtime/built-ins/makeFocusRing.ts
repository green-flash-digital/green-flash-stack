import { gradeContrast } from "../../color/contrast.js";
import {
  cssVarName,
  type CSSVars,
  type UtilProblem,
  type CreateMake,
  type UtilDefinition
} from "../define.js";
import { contrastProblem } from "./contrast-check.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type FocusRingOptions = {
  /** Draw the ring inside the element, for ones a container clips (overflow: hidden, a list's edge). */
  inset?: boolean;
};

/** Not typed by token names: the ring is one per theme. */
export type MakeFocusRing = (options?: FocusRingOptions) => string;

/**
 * `&:focus-visible { ${makeFocusRing()} }` → `outline: … solid …;
 * outline-offset: …;`. An outline, not a box-shadow: outlines follow
 * border-radius, take no space, and survive forced-colors mode.
 */
export const createMakeFocusRing: CreateMake<MakeFocusRing> =
  (vars, { prefix }) =>
  (options) => {
    if (vars.color === undefined) throw new Error("makeFocusRing needs focusRing in tokens.json");
    const v = (token: string) => `var(${cssVarName(prefix, "focusRing", token)})`;
    const offset = options?.inset ? `calc(-1 * (${v("width")} + ${v("offset")}))` : v("offset");
    return `outline: ${v("width")} solid ${v("color")}; outline-offset: ${offset};`;
  };

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** WCAG 2.4.13 Focus Appearance (AAA) asks for a ring at least this thick. */
export const FOCUS_RING_MIN_WIDTH = 2;
/** WCAG 1.4.11 Non-text Contrast (AA): the ring against what it sits on. */
export const FOCUS_RING_MIN_CONTRAST = 3;

/**
 * Semantic roles something else is drawn `on`: the surfaces a focused
 * element, and so its ring, sits on.
 */
export function surfaceRoles(semantic: Record<string, { on?: string }>): string[] {
  return [...new Set(Object.values(semantic).flatMap(({ on }) => (on ? [on] : [])))].filter(
    (role) => role in semantic
  );
}

/**
 * `&:focus-visible { ${makeFocusRing()} }` → `outline: … solid …;
 * outline-offset: …;`. An outline, not a box-shadow: outlines follow
 * border-radius, take no space, and survive forced-colors mode (Windows High
 * Contrast), where box-shadows vanish. tokens.json `focusRing.color` names a
 * semantic role (so the ring follows light/dark) or a palette color.
 */
export const focusRing: UtilDefinition<CSSVars, MakeFocusRing> = {
  name: "focusRing",
  toVars: ({ prefix, focusRing, semantic }): CSSVars => {
    if (!focusRing) return {};
    const { color, width, offset } = focusRing;
    return {
      color: `var(${cssVarName(prefix, color in semantic ? "semantic" : "color", color)})`,
      width: `${width}px`,
      offset: `${offset}px`
    };
  },
  toUtil: createMakeFocusRing,
  check: ({ config, all, mode }) => {
    const ring = config.focusRing;
    if (!ring) return [];
    const problems: UtilProblem[] = [];
    const palette = all.color ?? {};
    const tokenOf = (name: string) => config.semantic[name]?.[mode] ?? name;
    const ringToken = tokenOf(ring.color);
    if (!(ringToken in palette)) {
      return [
        {
          level: "error",
          code: "focus-ring-unknown-color",
          message: `"${ring.color}" isn't a semantic role or a color token.`,
          path: "focusRing.color"
        }
      ];
    }
    if (ring.width < FOCUS_RING_MIN_WIDTH) {
      problems.push({
        level: "warning",
        code: "focus-ring-thin",
        message: `A ${ring.width}px ring is hard to see; WCAG 2.4.13 (AAA) asks for ${FOCUS_RING_MIN_WIDTH}px.`,
        path: "focusRing.width"
      });
    }
    const strictness = contrastProblem(config);
    if (!strictness) return problems;
    for (const surface of surfaceRoles(config.semantic)) {
      const surfaceToken = tokenOf(surface);
      const grade = gradeContrast(
        String(palette[ringToken] ?? ""),
        String(palette[surfaceToken] ?? "")
      );
      if (grade && grade.ratio < FOCUS_RING_MIN_CONTRAST) {
        problems.push({
          level: strictness.level,
          code: "focus-ring-contrast",
          message: `${mode} mode: the focus ring (${ringToken}) on ${surface} (${surfaceToken}) is ${grade.ratio}:1; it needs ${FOCUS_RING_MIN_CONTRAST}:1 (WCAG 1.4.11).${strictness.hint}`,
          path: "focusRing.color"
        });
      }
    }
    return problems;
  }
};
