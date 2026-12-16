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

/** `path` is `at` or inside it (`semantic.text.on` is under `semantic.text`). */
export const isUnder = (path: string | undefined, at: string) =>
  path !== undefined && (path === at || path.startsWith(`${at}.`));

/**
 * Every problem to show: the live build's, plus the last save's real build
 * while the draft still matches it (the real build can find more, such as
 * missing util files). Duplicates are dropped.
 */
export function currentProblems(
  live: Diagnostic[],
  lastSave: Diagnostic[] | undefined,
  dirty: boolean
): Diagnostic[] {
  const all = [...live, ...(!dirty && lastSave ? lastSave : [])];
  const seen = new Set<string>();
  return all.filter((d) => {
    const key = [d.level, d.code, d.path, d.message].join("\u0000");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Where a problem's tokens.json path is edited: the section (and item) to
 * link to. Theme and dark-mode prefixes ("themes.glass.dark.") are dropped;
 * the item is the same one.
 */
export function problemLocation(
  path: string | undefined
): { href: string; item?: string } | undefined {
  if (!path) return undefined;
  const p = path.replace(/^themes\.[^.]+\./, "").replace(/^dark\./, "");
  const [head, second, third] = p.split(".");
  const at = (section: string, item?: string) => ({
    href: item ? `/config/${section}?item=${encodeURIComponent(item)}` : `/config/${section}`,
    item
  });
  switch (head) {
    case "color":
      return second === "palette" && third
        ? at("color/palette", `color.palette.${third}`)
        : at("color/palette");
    case "semantic":
      return at("color/roles", second ? `semantic.${second}` : undefined);
    case "font":
    case "text":
      return at("type", second ? `${head}.${second}` : undefined);
    case "space":
      return at("space");
    case "size":
      return at("sizes", second ? `size.${second}` : undefined);
    case "breakpoint":
      return at("breakpoints", second ? `breakpoint.${second}` : undefined);
    case "radius":
      return at("radius", second ? `radius.${second}` : undefined);
    case "layer":
      return at("layers");
    case "focusRing":
      return { href: "/config/focus", item: undefined };
    case "motion":
      return (second === "duration" || second === "easing") && third
        ? at("motion", `motion.${second}.${third}`)
        : at("motion");
    case "container":
      return (second === "names" || second === "widths") && third
        ? at("containers", `container.${second}.${third}`)
        : at("containers");
    case "base":
    case "prefix":
      return { href: "/config/foundations", item: undefined };
    default:
      return undefined;
  }
}

/**
 * Which theme (and, for dark-mode values, which mode) a problem's path is
 * about: "themes.glass.dark.color…" → glass, dark; "dark.color…" →
 * default, dark; anything else → default, mode not implied.
 */
export function problemScope(path: string | undefined): {
  theme: string;
  mode?: "dark";
} {
  const match = /^themes\.([^.]+)\.(.*)$/.exec(path ?? "");
  const theme = match ? match[1] : "default";
  const rest = match ? match[2] : (path ?? "");
  return rest.startsWith("dark.") ? { theme, mode: "dark" } : { theme };
}

/**
 * The problems that apply to `theme`, with paths as its items use them: the
 * default's (also inherited by the theme), and the theme's own with its
 * "themes.<name>." prefix dropped. Other themes' problems are left out, and
 * "dark." is dropped, since an item covers both modes.
 */
export function problemsForTheme(problems: Diagnostic[], theme: string): Diagnostic[] {
  const own = `themes.${theme}.`;
  return problems.flatMap((d) => {
    if (d.path === undefined) return [d];
    let path = d.path;
    if (path.startsWith(own)) path = path.slice(own.length);
    else if (path.startsWith("themes.")) return [];
    return [{ ...d, path: path.replace(/^dark\./, "") }];
  });
}
