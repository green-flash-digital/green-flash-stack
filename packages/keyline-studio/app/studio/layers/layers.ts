/**
 * Layers (tokens.json `layer`): names listed lowest first, each a z-index
 * 100 above the last. Not themed, so read from the draft. The checks catch
 * orders that hide things people need: a tooltip or toast under a modal
 * never shows inside one.
 */
import type { ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";

export const LAYER_STEP = 100;

export const layersOf = (draft: TokensDraft): string[] =>
  (draft as { layer?: string[] }).layer ?? [];

export const zIndexOf = (layers: string[], name: string) => (layers.indexOf(name) + 1) * LAYER_STEP;

/**
 * Orders that go wrong, by common layer names: [below, above, why]. Only
 * pairs where both names are in the list are checked.
 */
const MUST_BE_ABOVE: [string, string, string][] = [
  ["modal", "tooltip", "a tooltip in a modal would be hidden behind it"],
  ["modal", "toast", "a toast shown while a modal is open would be hidden"],
  ["modal", "popover", "a popover in a modal would be hidden behind it"],
  ["overlay", "modal", "the modal would sit under its own backdrop"],
  ["backdrop", "modal", "the modal would sit under its own backdrop"],
  ["sticky", "modal", "a sticky header would cover the modal"],
  ["header", "modal", "the header would cover the modal"],
  ["dropdown", "modal", "an open dropdown would cover the modal"]
];

/** A layer's own check: is it above everything it must be above? */
export function layerCheck(name: string, layers: string[]): { status: ItemStatus; label: string } {
  const at = layers.indexOf(name);
  for (const [below, above, why] of MUST_BE_ABOVE) {
    const other = layers.indexOf(below);
    if (above === name && other >= 0 && other > at) {
      return { status: "warning", label: `Under ${below}: ${why}` };
    }
  }
  return { status: "ok", label: `z-index ${zIndexOf(layers, name)}` };
}

// ---- edits (inside `update`) --------------------------------------------------

function list(draft: TokensDraft): string[] {
  const d = draft as { layer?: string[] };
  d.layer ??= [];
  return d.layer;
}

export function addLayer(draft: TokensDraft, name: string) {
  const layers = list(draft);
  if (!layers.includes(name)) layers.push(name);
}

export function renameLayer(draft: TokensDraft, from: string, to: string) {
  const layers = list(draft);
  const i = layers.indexOf(from);
  if (i >= 0 && from !== to && !layers.includes(to)) layers[i] = to;
}

export function removeLayer(draft: TokensDraft, name: string) {
  const layers = list(draft);
  const i = layers.indexOf(name);
  if (i >= 0) layers.splice(i, 1);
}

/** Move a layer one place up (above the next) or down. */
export function moveLayer(draft: TokensDraft, name: string, by: 1 | -1) {
  const layers = list(draft);
  const i = layers.indexOf(name);
  const j = i + by;
  if (i < 0 || j < 0 || j >= layers.length) return;
  [layers[i], layers[j]] = [layers[j], layers[i]];
}
