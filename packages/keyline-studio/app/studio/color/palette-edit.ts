/**
 * Palette edits on the draft (called inside `update`, so they mutate). A color
 * lives in more places than `color.palette`: dark mode and themes override it
 * by name, and semantic roles point at its tokens. Renaming or removing it
 * keeps those in step.
 */
import type { TokensDraft } from "../studio.compile";

type Palette = Record<string, unknown>;
type Overrides = { color?: { palette?: Palette } & Record<string, unknown> } & Record<
  string,
  unknown
>;

/** Every palette that names colors by key: the top-level one, dark's, and each theme's (and its dark's). */
function palettes(draft: TokensDraft): Palette[] {
  const found: Palette[] = [];
  if (draft.color?.palette) found.push(draft.color.palette);
  const overrides = [draft.dark, ...Object.values(draft.themes ?? {})] as (Overrides | undefined)[];
  for (const theme of Object.values(draft.themes ?? {}) as Overrides[]) {
    overrides.push(theme.dark as Overrides | undefined);
  }
  for (const o of overrides) {
    const palette = o?.color?.palette;
    if (palette && typeof palette === "object") found.push(palette);
  }
  return found;
}

/** Every semantic role map: the top-level one and each theme's. */
function semantics(draft: TokensDraft): Record<string, Record<string, unknown>>[] {
  const found = [draft.semantic ?? {}] as Record<string, Record<string, unknown>>[];
  for (const theme of Object.values(draft.themes ?? {}) as Overrides[]) {
    if (theme.semantic && typeof theme.semantic === "object") {
      found.push(theme.semantic as Record<string, Record<string, unknown>>);
    }
  }
  return found;
}

/** Rename a key in place, keeping its position. */
function renameKey(record: Palette, from: string, to: string) {
  if (!(from in record)) return;
  const entries = Object.entries(record).map(
    ([key, value]) => [key === from ? to : key, value] as const
  );
  for (const key of Object.keys(record)) delete record[key];
  for (const [key, value] of entries) record[key] = value;
}

/** `from` or `from-<variant>` → the same under `to`; anything else unchanged. */
function renameToken(token: unknown, from: string, to: string): unknown {
  if (typeof token !== "string") return token;
  if (token === from) return to;
  if (token.startsWith(`${from}-`)) return `${to}${token.slice(from.length)}`;
  return token;
}

/**
 * Rename a palette color everywhere it's named. Does nothing when `to` is
 * taken (the name input shows that instead). Tokens of a longer color that
 * starts with the same name (`neutral-light` when renaming `neutral`) are left
 * alone.
 */
export function renameColor(draft: TokensDraft, from: string, to: string) {
  const names = Object.keys(draft.color?.palette ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  const longer = names.filter((name) => name !== from && name.startsWith(`${from}-`));
  const owns = (token: unknown) =>
    typeof token === "string" &&
    !longer.some((name) => token === name || token.startsWith(`${name}-`));

  for (const palette of palettes(draft)) renameKey(palette, from, to);
  for (const roles of semantics(draft)) {
    for (const role of Object.values(roles)) {
      if (!role || typeof role !== "object") continue;
      for (const mode of ["light", "dark"] as const) {
        if (owns(role[mode])) role[mode] = renameToken(role[mode], from, to);
      }
    }
  }
}

/** Remove a palette color, with its dark and theme overrides. Semantic roles that used it are left to the diagnostics. */
export function removeColor(draft: TokensDraft, name: string) {
  for (const palette of palettes(draft)) delete palette[name];
}

/** A name not in the palette yet: "color", "color-2", … */
export function freeColorName(draft: TokensDraft, base = "color"): string {
  const names = new Set(Object.keys(draft.color?.palette ?? {}));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base}-${i}`)) return `${base}-${i}`;
}
