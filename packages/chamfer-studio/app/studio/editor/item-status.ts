/**
 * List + detail logic that doesn't render: statuses, the build's findings per
 * item, which item is selected, and when the config routes can skip a reload.
 */
import type { ShouldRevalidateFunctionArgs } from "react-router";

import type { Diagnostic } from "@chamfer-css/core/client";

export type ItemStatus = "ok" | "warning" | "error" | "unchecked";

const RANK: Record<ItemStatus, number> = { unchecked: 0, ok: 1, warning: 2, error: 3 };

/** The worse of two statuses. */
export const worse = (a: ItemStatus, b: ItemStatus): ItemStatus => (RANK[b] > RANK[a] ? b : a);

/** The build's diagnostics at `path` or under it. */
export const diagnosticsAt = (diagnostics: Diagnostic[], path: string) =>
  diagnostics.filter((d) => d.path === path || d.path?.startsWith(`${path}.`));

/**
 * An item's status: its own checks (Studio's grades) combined with what the
 * build says about its path. The label is the build's message when that's
 * the worse of the two.
 */
export function itemStatus(
  own: { status: ItemStatus; label: string },
  diagnostics: Diagnostic[],
  path: string
): { status: ItemStatus; statusLabel: string } {
  const found = diagnosticsAt(diagnostics, path);
  const worst = found.find((d) => d.level === "error") ?? found.find((d) => d.level === "warning");
  if (worst && RANK[worst.level] > RANK[own.status]) {
    return { status: worst.level, statusLabel: worst.message };
  }
  return { status: own.status, statusLabel: own.label };
}

/**
 * For the config routes' shouldRevalidate: selecting an item only changes
 * the query, so there's no need to re-read tokens.json. Saves and the
 * file-watch revalidation still run as usual.
 */
export function skipQueryOnlyRevalidation({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate
}: ShouldRevalidateFunctionArgs) {
  const queryOnly =
    currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search;
  return !formMethod && queryOnly ? false : defaultShouldRevalidate;
}

/**
 * Which item to show: the URL's, if it's one of `ids`, otherwise the first.
 * Taking the first when `?item=` is missing or stale (renamed on disk) keeps a
 * form open without writing to the URL.
 */
export function pickSelected(selected: string | null, ids: string[]): string | undefined {
  return selected && ids.includes(selected) ? selected : ids[0];
}
