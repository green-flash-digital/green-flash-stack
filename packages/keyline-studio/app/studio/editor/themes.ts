/**
 * New, rename and delete for tokens.json `themes`. Pure: each takes the draft
 * (an immer draft in the app) and changes it in place.
 */
import { TOKEN_NAME } from "./token-name";

type Json = Record<string, unknown>;

const themesOf = (draft: Json) => (draft.themes ?? {}) as Record<string, unknown>;

/** Why `name` can't be a theme, or undefined if it can. `current` is the theme being renamed. */
export function themeNameError(draft: Json, name: string, current?: string): string | undefined {
  if (name === "") return "Give the theme a name.";
  if (name === "default") return "“default” is the top-level values; pick another name.";
  if (!TOKEN_NAME.test(name)) return "Use lowercase letters, numbers and dashes (high-contrast).";
  if (name !== current && name in themesOf(draft)) return `There's already a “${name}” theme.`;
  return undefined;
}

/** A new, empty theme: it inherits every value until something is set in it. */
export function addTheme(draft: Json, name: string) {
  const error = themeNameError(draft, name);
  if (error) throw new Error(error);
  draft.themes = { ...themesOf(draft), [name]: {} };
}

/** Renames a theme in place, keeping the themes' order. */
export function renameTheme(draft: Json, from: string, to: string) {
  if (from === to) return;
  const error = themeNameError(draft, to, from);
  if (error) throw new Error(error);
  const themes = themesOf(draft);
  if (!(from in themes)) throw new Error(`There's no “${from}” theme.`);
  draft.themes = Object.fromEntries(
    Object.entries(themes).map(([name, value]) => [name === from ? to : name, value])
  );
}

/** Removes a theme and everything set in it; drops `themes` when it was the last. */
export function deleteTheme(draft: Json, name: string) {
  const themes = { ...themesOf(draft) };
  delete themes[name];
  if (Object.keys(themes).length === 0) delete draft.themes;
  else draft.themes = themes;
}

/** How many values a theme sets itself, for the delete confirmation. */
export function overrideCount(draft: Json, name: string): number {
  const count = (value: unknown): number =>
    value !== null && typeof value === "object" && !Array.isArray(value)
      ? Object.values(value).reduce<number>((sum, v) => sum + count(v), 0)
      : 1;
  const theme = themesOf(draft)[name];
  return theme === undefined ? 0 : count(theme);
}
