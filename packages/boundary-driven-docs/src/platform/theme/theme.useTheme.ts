import { useCallback, useSyncExternalStore } from "react";

import { STORAGE_KEY } from "./theme.model.ts";
import type { Theme } from "./theme.model.ts";

const root = () => document.documentElement;
const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

/** The theme on screen: the chosen one, or the system's when none is chosen. */
function current(): Theme {
  const chosen = root().dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return systemQuery().matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const query = systemQuery();
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  query.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    query.removeEventListener("change", onChange);
  };
}

/**
 * The theme on screen, and a way to flip it. Business-blind: it sets
 * `data-theme` on the root and the stylesheet does the rest. Choosing the
 * system's own theme clears the choice, so the site follows the system again.
 */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as const);

  const toggle = useCallback(() => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    const system: Theme = systemQuery().matches ? "dark" : "light";
    try {
      if (next === system) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page reloads.
    }
    if (next === system) delete root().dataset.theme;
    else root().dataset.theme = next;
  }, []);

  return { theme, toggle };
}
