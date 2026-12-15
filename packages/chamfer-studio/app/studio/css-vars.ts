/**
 * Reads the live root.css back into variables: each theme's values, the
 * default's filled in under every theme block's overrides.
 */
export type CssVar = { name: string; value: string };

/** `selector { --a: b; … }` blocks → selector → declarations, in order. */
function blocks(rootCss: string): [string, Map<string, string>][] {
  const found: [string, Map<string, string>][] = [];
  for (const match of rootCss.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const declarations = new Map<string, string>();
    for (const line of match[2].split(";")) {
      const colon = line.indexOf(":");
      const name = line.slice(0, colon).trim();
      if (colon > 0 && name.startsWith("--")) declarations.set(name, line.slice(colon + 1).trim());
    }
    found.push([match[1].trim(), declarations]);
  }
  return found;
}

/** Every variable with its value in `theme` (light-dark() values included as written). */
export function varsForTheme(rootCss: string, theme: string): CssVar[] {
  const all = blocks(rootCss);
  const defaults = all[0]?.[1] ?? new Map<string, string>();
  const overrides =
    all.find(([selector]) => selector === `[data-theme="${theme}"]`)?.[1] ??
    new Map<string, string>();
  return [...defaults].map(([name, value]) => ({ name, value: overrides.get(name) ?? value }));
}
