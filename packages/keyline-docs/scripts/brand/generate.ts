/**
 * Writes every Keyline icon from the two source SVGs beside this file:
 *
 *   node scripts/brand/generate.ts
 *
 * - keyline-mark.svg: the mark (crop marks around a token). Its marks switch
 *   to light in dark mode, so it's the favicon wherever SVG favicons work.
 * - App icons are drawn here: the mark, light, on a dark tile. "any" icons
 *   get a rounded tile (shown as-is); the maskable icon and Apple's are
 *   full-bleed with the mark inside the safe zone, since the platform
 *   crops them (Android to a circle or squircle, iOS to a rounded square).
 * - keyline-wordmark.svg / keyline-wordmark-dark.svg: the mark and "keyline"
 *   for light and dark backgrounds. The letters are Inter Display Bold (SIL
 *   Open Font License) turned into outlines, so they need no font; they're
 *   copied, not drawn here.
 *
 * PNGs are drawn in headless system Chrome, so they match what browsers draw.
 * Re-run after changing either SVG.
 */
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const docsPublic = path.resolve(here, "../../.documints/public");
const studioPublic = path.resolve(here, "../../../keyline-studio/public");

const mark = readFileSync(path.join(here, "keyline-mark.svg"), "utf8");

/** The mark, light, on a dark tile. `mark` is its width as a share of the tile. */
function appIcon({ mark, radius }: { mark: number; radius: number }) {
  const offset = (64 - 64 * mark) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14b8a6" /><stop offset="1" stop-color="#8b6cf0" />
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="${radius}" fill="#141a19" />
  <g transform="translate(${offset} ${offset}) scale(${mark})">
    <path d="M9 21V9h12M43 9h12v12M55 43v12H43M21 55H9V43" fill="none" stroke="#f2f5f4" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="21" y="21" width="22" height="22" rx="6" fill="url(#t)" />
  </g>
</svg>`;
}
/** Shown as-is (install dialogs, the app switcher): its own rounded corners. */
const anyIcon = appIcon({ mark: 0.58, radius: 14 });
/** Cropped by Android to its own shape: the safe zone is the middle 80% circle. */
const maskableIcon = appIcon({ mark: 0.48, radius: 0 });
/** Rounded by iOS itself; it shows a transparent corner as black. */
const appleIcon = appIcon({ mark: 0.56, radius: 0 });

/** [svg, size in px, files to write] */
const pngs: [svg: string, size: number, out: string[]][] = [
  [
    mark,
    16,
    [path.join(studioPublic, "favicon-16x16.png"), path.join(docsPublic, "favicon-16x16.png")]
  ],
  [
    mark,
    32,
    [path.join(studioPublic, "favicon-32x32.png"), path.join(docsPublic, "favicon-32x32.png")]
  ],
  [
    appleIcon,
    180,
    [path.join(studioPublic, "apple-touch-icon.png"), path.join(docsPublic, "apple-touch-icon.png")]
  ],
  [anyIcon, 192, [path.join(studioPublic, "android-chrome-192x192.png")]],
  [anyIcon, 512, [path.join(studioPublic, "android-chrome-512x512.png")]],
  [maskableIcon, 512, [path.join(studioPublic, "android-chrome-maskable-512x512.png")]]
];

const browser = await chromium.launch({ channel: "chrome" });
const rendered = new Map<number, Buffer>();
for (const [svg, size, outs] of pngs) {
  // A fresh page at its final size for each icon: resizing one page between
  // shots sometimes captured a half-repainted frame.
  // Light, so the mark's marks are dark: PNG favicons can't switch with the theme.
  const page = await browser.newPage({
    colorScheme: "light",
    viewport: { width: size, height: size }
  });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`
  );
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );
  const png = await page.locator("svg").screenshot({ omitBackground: true });
  await page.close();
  if (svg === mark) rendered.set(size, png);
  for (const out of outs) {
    writeFileSync(out, png);
    console.log(`✓ ${path.relative(path.resolve(here, "../../.."), out)}`);
  }
}
await browser.close();

// favicon.ico: the 16px and 32px PNGs in one file (PNG-in-ICO, which every
// browser reads).
const sizes = [16, 32];
const images = sizes.map((s) => rendered.get(s)!);
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images[i].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[i].length;
});
const ico = Buffer.concat([header, ...images]);
for (const dir of [studioPublic, docsPublic]) {
  writeFileSync(path.join(dir, "favicon.ico"), ico);
  copyFileSync(path.join(here, "keyline-mark.svg"), path.join(dir, "favicon.svg"));
  console.log(`✓ ${path.relative(path.resolve(here, "../../.."), dir)}/favicon.ico, favicon.svg`);
}
for (const file of ["keyline-mark.svg", "keyline-wordmark.svg", "keyline-wordmark-dark.svg"]) {
  copyFileSync(path.join(here, file), path.join(docsPublic, file));
}
