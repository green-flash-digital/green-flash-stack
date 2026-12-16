/**
 * Where an edit goes, following the top bar's theme and mode, and what each
 * field's value is there. Pure (tested); forms use it through
 * `useEditTarget`.
 *
 *   theme    mode    palette and vibe (`color.…`)   everything else
 *   default  light   color                          the top level
 *   default  dark    dark.color                     the top level
 *   glass    light   themes.glass.color             themes.glass.<section>
 *   glass    dark    themes.glass.dark.color        themes.glass.<section>
 *
 * Values merge the way the build merges them (core's `deepMerge`): objects
 * key by key; hue/hex and steps/values replace each other; arrays replace.
 * The layers, lowest first: top level → `dark` → theme → theme `dark`.
 */
import { deepMerge, EXCLUSIVE_KEYS, THEMEABLE_KEYS } from "@chamfer-css/core/studio";

type Json = Record<string, unknown>;
export type Mode = "light" | "dark";
export type EditTarget = { theme: string; mode: Mode };

export const DEFAULT_TARGET: EditTarget = { theme: "default", mode: "light" };

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const split = (path: string) => path.split(".");

/** Dark mode changes colors only: `color.…`. */
const isColor = (path: string) => split(path)[0] === "color";

/** The tokens.json key prefixes of each layer under `target`, lowest first. */
function layers(target: EditTarget, path: string): string[][] {
  const colors = isColor(path) && target.mode === "dark";
  const theme = target.theme === "default" ? undefined : ["themes", target.theme];
  return [
    [],
    ...(colors ? [["dark"]] : []),
    ...(theme ? [theme] : []),
    ...(theme && colors ? [[...theme, "dark"]] : [])
  ];
}

/** Can a theme or dark mode change this? (`prefix`, containers and layers can't.) */
export function isThemeable(path: string): boolean {
  return THEMEABLE_KEYS.includes(split(path)[0]);
}

/** The layer an edit to `path` is written in. */
export function writeLayer(target: EditTarget, path: string): string[] {
  if (!isThemeable(path)) return [];
  return layers(target, path).at(-1)!;
}

/** True where the edit goes to the top-level values: the default, or a non-color field in dark mode. */
export const writesToBase = (target: EditTarget, path: string) =>
  writeLayer(target, path).length === 0;

/**
 * Under a theme (or dark mode, for colors) a field can be changed but not
 * added, renamed or removed: every theme must make the same tokens.
 */
export const canChangeStructure = (target: EditTarget, path: string) => writesToBase(target, path);

/** Why Add, Rename and Remove are off under `target`, for their title. */
export function structureNote(target: EditTarget): string {
  return target.theme === "default"
    ? "Change this in light mode: dark mode only recolors what light mode has."
    : `Change this in the default theme: “${target.theme}” has to make the same tokens.`;
}

/** Read-only here: a theme can't change it at all. */
export const isReadOnly = (target: EditTarget, path: string) =>
  target.theme !== "default" && !isThemeable(path);

export function getAt(root: unknown, keys: string[]): unknown {
  let at = root;
  for (const key of keys) {
    if (!isObject(at)) return undefined;
    at = at[key];
  }
  return at;
}

/** The value of `path` merged through `layerKeys` (each a key prefix into the draft). */
function merged(draft: unknown, layerKeys: string[][], path: string): unknown {
  const [section, ...rest] = split(path);
  let value: unknown = undefined;
  for (const layer of layerKeys) {
    value = deepMerge(value, getAt(draft, [...layer, section]));
  }
  return getAt(value, rest);
}

/** The effective value of `path` under `target`: what the build would use. */
export function effectiveValue(draft: unknown, target: EditTarget, path: string): unknown {
  return merged(draft, layers(target, path), path);
}

/** Where a layer's values come from, for "from default · dark". */
function layerLabel(layer: string[]): string {
  if (layer.length === 0) return "default";
  if (layer[0] === "dark") return "default · dark";
  return layer[2] === "dark" ? `${layer[1]} · dark` : layer[1];
}

export type FieldState = {
  /** What the build uses here. */
  value: unknown;
  /** Edits go to the top-level values, so there's nothing to inherit or reset. */
  base: boolean;
  /** Set in this layer (an override), so Reset applies. */
  overridden: boolean;
  /** What it would be without this layer's value. */
  inherited: unknown;
  /** The layer the inherited value comes from ("default", "default · dark"). */
  from: string | undefined;
};

export function fieldState(draft: unknown, target: EditTarget, path: string): FieldState {
  const all = isThemeable(path) ? layers(target, path) : [[]];
  const own = all.at(-1)!;
  const below = all.slice(0, -1);
  const base = own.length === 0;
  const overridden = !base && getAt(draft, [...own, ...split(path)]) !== undefined;
  // The lowest layer below that sets it, for the label
  const source = [...below]
    .reverse()
    .find((l) => getAt(draft, [...l, ...split(path)]) !== undefined);
  return {
    value: merged(draft, all, path),
    base,
    overridden,
    inherited: base ? undefined : merged(draft, below, path),
    from: source ? layerLabel(source) : undefined
  };
}

const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Remove `keys` and any objects it leaves empty, stopping at `stop` keys deep. */
function deleteAt(root: Json, keys: string[], stop: number) {
  const parents: Json[] = [];
  let at: unknown = root;
  for (const key of keys.slice(0, -1)) {
    if (!isObject(at)) return;
    parents.push(at);
    at = at[key];
  }
  if (!isObject(at)) return;
  delete at[keys.at(-1)!];
  // Prune emptied objects back up, but keep the layer's own root (a theme stays a theme)
  for (let i = keys.length - 1; i > stop; i--) {
    const parent = parents[i - 1];
    const child = parent?.[keys[i - 1]];
    if (isObject(child) && Object.keys(child).length === 0) delete parent[keys[i - 1]];
    else break;
  }
}

/** Drop a `dark` layer left empty (`dark: {}` means nothing). */
function pruneLayer(draft: Json, layer: string[]) {
  if (layer.at(-1) !== "dark") return;
  const parent = getAt(draft, layer.slice(0, -1));
  if (isObject(parent) && isObject(parent.dark) && Object.keys(parent.dark).length === 0)
    delete parent.dark;
}

/** Drop this layer's value of `path` so it inherits again (inside `update`). */
export function resetField(draft: Json, target: EditTarget, path: string) {
  const layer = writeLayer(target, path);
  if (layer.length === 0) return;
  deleteAt(draft, [...layer, ...split(path)], layer.length);
  pruneLayer(draft, layer);
}

/**
 * Set `path` in this target's layer (inside `update`). Setting one of an
 * exclusive pair (hue/hex) drops the other in the same layer. Under a theme
 * or dark mode, a value equal to the inherited one isn't written: the
 * override is dropped instead, so tokens.json only holds real differences.
 */
export function setField(draft: Json, target: EditTarget, path: string, value: unknown) {
  if (isReadOnly(target, path)) return;
  const layer = writeLayer(target, path);
  const keys = [...layer, ...split(path)];
  const key = keys.at(-1)!;
  const parentKeys = keys.slice(0, -1);

  const parentNow = getAt(draft, parentKeys);
  if (isObject(parentNow)) {
    for (const [a, b] of EXCLUSIVE_KEYS) {
      if (key === a) delete parentNow[b];
      if (key === b) delete parentNow[a];
    }
  }
  if (layer.length > 0) {
    const below = layers(target, path).slice(0, -1);
    if (equal(merged(draft, below, path), value)) return resetField(draft, target, path);
  }

  let at: Json = draft;
  for (const k of parentKeys) {
    if (!isObject(at[k])) at[k] = {};
    at = at[k] as Json;
  }
  at[key] = value;
}
