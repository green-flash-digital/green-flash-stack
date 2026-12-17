/**
 * Writes the social preview card (Open Graph / X) for the docs site:
 *
 *   node scripts/brand/og.ts
 *
 * 1200x630, the size Slack, X, LinkedIn, iMessage, etc... all crop to. The
 * wordmark is the outlined SVG beside this file, so it needs no font; the
 * headline uses the system UI font, which is fine for a PNG drawn once on a
 * Mac and committed. Re-run after changing the copy or the wordmark.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../.documints/public/og.png");
const wordmark = readFileSync(path.join(here, "keyline-wordmark-dark.svg"), "utf8");

const WIDTH = 1200;
const HEIGHT = 630;

const html = `<!doctype html>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    font-family: -apple-system, "SF Pro Display", system-ui, sans-serif;
    color: #f2f5f4;
    background: #141a19;
    position: relative;
    overflow: hidden;
  }
  /* A faint 8px grid: the thing keyline keeps everything on. */
  .grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgb(242 245 244 / 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgb(242 245 244 / 0.05) 1px, transparent 1px);
    background-size: 32px 32px;
    mask-image: radial-gradient(ellipse at 85% 50%, black 10%, transparent 70%);
  }
  .glow {
    position: absolute;
    width: 760px;
    height: 760px;
    right: -260px;
    top: -60px;
    background: radial-gradient(circle, rgb(139 108 240 / 0.28), rgb(20 184 166 / 0.12) 45%, transparent 70%);
  }
  /* The mark's crop marks, big, framing the right side. */
  .marks {
    position: absolute;
    right: 80px;
    top: 50%;
    width: 260px;
    height: 260px;
    transform: translateY(-50%);
  }
  .content {
    position: absolute;
    left: 88px;
    top: 0;
    bottom: 0;
    width: 800px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 40px;
  }
  .wordmark svg { display: block; height: 52px; width: auto; }
  h1 {
    margin: 0;
    font-size: 64px;
    line-height: 1.05;
    font-weight: 700;
    letter-spacing: -0.03em;
  }
  h1 span {
    display: block;
    background: linear-gradient(90deg, #2dd4bf, #a78bfa);
    -webkit-background-clip: text;
    color: transparent;
  }
  p {
    margin: 0;
    font-size: 26px;
    line-height: 1.4;
    color: rgb(242 245 244 / 0.7);
    max-width: 620px;
  }
  .url {
    position: absolute;
    left: 88px;
    bottom: 48px;
    font-size: 20px;
    color: rgb(242 245 244 / 0.45);
    letter-spacing: 0.01em;
  }
</style>
<div class="grid"></div>
<div class="glow"></div>
<svg class="marks" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14b8a6" /><stop offset="1" stop-color="#8b6cf0" />
    </linearGradient>
  </defs>
  <path d="M9 21V9h12M43 9h12v12M55 43v12H43M21 55H9V43" fill="none" stroke="#f2f5f4" stroke-opacity="0.85" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
  <rect x="21" y="21" width="22" height="22" rx="6" fill="url(#t)" />
</svg>
<div class="content">
  <div class="wordmark">${wordmark}</div>
  <h1>Let your design evolve.<span>Without the regressions.</span></h1>
  <p>Typed design tokens. When the design changes, the build tells you exactly what broke.</p>
</div>
<div class="url">keyline.greenflash.digital</div>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
await page.setContent(html);
await page.evaluate(
  () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
);
writeFileSync(out, await page.screenshot({ type: "png" }));
await browser.close();
console.log(`✓ ${path.relative(path.resolve(here, "../../.."), out)}`);
