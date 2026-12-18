/**
 * Renders the social card (scripts/og/og.html) to public/og.png at 1200 × 630,
 * using the mark in public/favicon.svg. Run with `yarn og` after changing
 * either one. Needs Chrome installed (Playwright drives the system browser).
 */
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

const root = resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);
const font = (weight: number) =>
  pathToFileURL(require.resolve(`@fontsource/geist/files/geist-latin-${weight}-normal.woff2`)).href;

// Comments are stripped: one inside the mark would end the template's own.
const mark = (await readFile(join(root, "public/favicon.svg"), "utf8")).replace(
  /<!--[\s\S]*?-->/g,
  ""
);
const html = (await readFile(join(root, "scripts/og/og.html"), "utf8"))
  .replaceAll("{{MARK}}", mark)
  .replace("{{GEIST_400}}", font(400))
  .replace("{{GEIST_600}}", font(600));

// Loaded from a file, not set as content, so the page may read the font files.
const page = join(await mkdtemp(join(tmpdir(), "og-")), "og.html");
await writeFile(page, html);

const browser = await chromium.launch({ channel: "chrome" });
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await tab.goto(pathToFileURL(page).href);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: join(root, "public/og.png") });
  console.log("Wrote public/og.png");
} finally {
  await browser.close();
}
