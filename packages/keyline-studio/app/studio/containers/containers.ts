/**
 * Container queries: the named containers and the widths their children
 * respond at (tokens.json `container`). Not themed, so read from the draft.
 *
 * Accessibility: a container is never wider than the viewport, and at 400%
 * zoom a 1280px screen is 320px wide (WCAG 1.4.10), so a component's layouts
 * up to 320px are the ones people who zoom get.
 */
import type { Breakpoint } from "../breakpoints/breakpoints";
import type { ItemStatus } from "../editor/item-status";
import type { TokensDraft } from "../studio.compile";

export type Containers = { names: string[]; widths: Record<string, number> };

export function containersOf(draft: TokensDraft): Containers {
  const c = (draft as { container?: Partial<Containers> }).container;
  return { names: c?.names ?? [], widths: c?.widths ?? {} };
}

/** The widths as breakpoints, narrowest first, for the shared range logic. */
export const widthList = (c: Containers): Breakpoint[] =>
  Object.entries(c.widths)
    .map(([name, px]) => ({ name, px }))
    .sort((a, b) => a.px - b.px);

// ---- edits (inside `update`) --------------------------------------------------

function ensure(draft: TokensDraft): Containers {
  const d = draft as { container?: Partial<Containers> };
  d.container ??= {};
  d.container.names ??= [];
  d.container.widths ??= {};
  return d.container as Containers;
}

/** Names for new widths, in order, before falling back to width-2, width-3… */
export const WIDTH_NAMES = ["sm", "md", "lg", "xl"];

/** `base`, or `base-2`, `base-3`… whichever isn't in `taken`. */
export function freeName(taken: string[], base: string): string {
  if (!taken.includes(base)) return base;
  for (let i = 2; ; i++) if (!taken.includes(`${base}-${i}`)) return `${base}-${i}`;
}

export function addName(draft: TokensDraft, name: string) {
  const c = ensure(draft);
  if (!c.names.includes(name)) c.names.push(name);
}

export function renameName(draft: TokensDraft, from: string, to: string) {
  const c = ensure(draft);
  const i = c.names.indexOf(from);
  if (i < 0 || from === to || c.names.includes(to)) return;
  c.names[i] = to;
}

export function removeName(draft: TokensDraft, name: string) {
  const c = ensure(draft);
  c.names = c.names.filter((n) => n !== name);
}

export function setWidth(draft: TokensDraft, name: string, px: number) {
  ensure(draft).widths[name] = px;
}

/** Rename a width, keeping its place. Does nothing if `to` is taken. */
export function renameWidth(draft: TokensDraft, from: string, to: string) {
  const c = ensure(draft);
  if (from === to || !(from in c.widths) || to in c.widths) return;
  const entries = Object.entries(c.widths).map(([k, v]) => [k === from ? to : k, v] as const);
  c.widths = Object.fromEntries(entries);
}

export function removeWidth(draft: TokensDraft, name: string) {
  delete ensure(draft).widths[name];
}

// ---- checks -----------------------------------------------------------------

/** A width's own check: another width the same means one never applies alone. */
export function widthCheck(
  name: string,
  px: number,
  all: Breakpoint[]
): { status: ItemStatus; label: string } {
  const same = all.filter((w) => w.name !== name && w.px === px).map((w) => w.name);
  if (same.length > 0) return { status: "warning", label: `Same width as ${same.join(", ")}` };
  return { status: "ok", label: `From ${px}px` };
}
