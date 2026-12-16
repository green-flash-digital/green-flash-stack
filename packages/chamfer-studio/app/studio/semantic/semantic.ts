/**
 * Semantic roles as the live build made them: each role's color in light and
 * dark mode, for one theme, and what it's drawn on. Read back from the CSS
 * (`light-dark(var(--p-color-a), var(--p-color-b))`), so theme overrides of
 * both the roles and the palette are already applied.
 */
import { gradeContrast } from "@chamfer-css/core/color";
import { cssVarName } from "@chamfer-css/core/runtime";

import { colorTokens, valueInMode } from "../color/palette";
import { varsForTheme } from "../css-vars";
import type { ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";
import type { ColorMode } from "../studio.context";

export type RoleSide = {
  /** The color token, e.g. "neutral-900"; undefined if the role names no real color. */
  token: string | undefined;
  /** Its value in this mode, e.g. "oklch(0.37 0 0)". */
  value: string | undefined;
};

export type SemanticRole = {
  name: string;
  cssVar: string;
  /** The role it's drawn on (text on surface), as configured for this theme. */
  on: string | undefined;
  light: RoleSide;
  dark: RoleSide;
};

export const MODES: ColorMode[] = ["light", "dark"];

type RoleConfig = { light?: string; dark?: string; on?: string };

/** The role config for a theme: the theme's override over the default's. */
function roleConfigs(draft: TokensDraft, theme: string): Record<string, RoleConfig> {
  const base = (draft.semantic ?? {}) as Record<string, RoleConfig>;
  const override =
    theme === "default"
      ? {}
      : (((draft.themes?.[theme] as { semantic?: unknown } | undefined)?.semantic ?? {}) as Record<
          string,
          RoleConfig
        >);
  const merged: Record<string, RoleConfig> = {};
  for (const name of new Set([...Object.keys(base), ...Object.keys(override)])) {
    merged[name] = { ...base[name], ...override[name] };
  }
  return merged;
}

export function semanticRoles(rootCss: string, draft: TokensDraft, theme: string): SemanticRole[] {
  const prefix = draft.prefix ?? "";
  const roleStart = cssVarName(prefix, "semantic", "");
  const colorVar = /^var\((--[^)]+)\)$/;
  const colors = Object.fromEntries(
    MODES.map((mode) => [mode, colorTokens(rootCss, prefix, theme, mode)])
  ) as Record<ColorMode, ReturnType<typeof colorTokens>>;
  const configs = roleConfigs(draft, theme);

  return varsForTheme(rootCss, theme)
    .filter(({ name }) => name.startsWith(roleStart))
    .map(({ name, value }) => {
      const role = name.slice(roleStart.length);
      const side = (mode: ColorMode): RoleSide => {
        const ref = valueInMode(value, mode).match(colorVar)?.[1];
        const swatch = colors[mode].find((s) => s.cssVar === ref);
        return { token: swatch?.token, value: swatch?.value };
      };
      return {
        name: role,
        cssVar: name,
        on: configs[role]?.on,
        light: side("light"),
        dark: side("dark")
      };
    });
}

/** Every color token name, in build order (the same in every theme and mode). */
export function colorTokenNames(rootCss: string, prefix: string): string[] {
  return colorTokens(rootCss, prefix, "default", "light").map((t) => t.token);
}

/**
 * A role's check against the role it's drawn on, at body-text size, in both
 * modes: an error if either mode is under AA or has no color.
 */
export function pairCheck(
  fg: Record<ColorMode, string | undefined>,
  bg: Record<ColorMode, string | undefined>,
  onName: string
): { status: ItemStatus; label: string } {
  const grades = MODES.map((mode) => {
    const a = fg[mode];
    const b = bg[mode];
    return { mode, grade: a && b ? gradeContrast(a, b) : null };
  });
  const failing = grades.find((g) => !g.grade?.aa);
  if (failing) {
    return {
      status: "error",
      label: failing.grade
        ? `Under AA in ${failing.mode} mode (${failing.grade.ratio}:1)`
        : `No color in ${failing.mode} mode`
    };
  }
  const aaa = grades.every((g) => g.grade?.aaa);
  return { status: "ok", label: `${aaa ? "AAA" : "AA"} on ${onName} in both modes` };
}
