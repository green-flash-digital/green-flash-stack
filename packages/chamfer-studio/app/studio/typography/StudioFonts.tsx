/**
 * Loads every typeface tokens.json names (in each theme) from Google Fonts,
 * in the weights it lists, so previews draw the real font and not the
 * fallback. React hoists the links into <head>.
 */
import { useEffect, useState } from "react";

import { themesOf } from "../studio.compile";
import { useStudio } from "../studio.context";
import { fontAvailable, googleFontsHref, typographyOf } from "./typography";

export function StudioFonts() {
  const { draft } = useStudio();
  const hrefs = new Set<string>();
  for (const theme of themesOf(draft)) {
    for (const font of Object.values(typographyOf(draft, theme).font)) {
      if (font.name) hrefs.add(googleFontsHref(font.name, font.weights ?? []));
    }
  }
  return (
    <>
      {[...hrefs].map((href) => (
        <link key={href} rel="stylesheet" href={href} precedence="studio-fonts" />
      ))}
    </>
  );
}

/**
 * Whether each typeface draws in this browser, by name. Measured after
 * hydration, then again as web fonts finish loading (null until measured).
 */
export function useFontAvailability(names: string[]): (name: string) => boolean | null {
  const key = [...new Set(names)].join("\n");
  const [available, setAvailable] = useState<Record<string, boolean | null>>({});
  useEffect(() => {
    const check = () =>
      setAvailable(Object.fromEntries(key.split("\n").map((name) => [name, fontAvailable(name)])));
    check();
    const fonts = document.fonts;
    if (!fonts) return;
    // Ask for each face, so ones no element uses yet still load.
    void Promise.all(
      key
        .split("\n")
        .map((name) => fonts.load(`16px "${name.replaceAll('"', "")}"`).catch(() => []))
    ).then(check);
    fonts.addEventListener("loadingdone", check);
    return () => fonts.removeEventListener("loadingdone", check);
  }, [key]);
  return (name: string) => available[name] ?? null;
}
