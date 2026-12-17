/**
 * Screenshots every Keyline Studio section for the docs.
 *
 *   yarn screenshots:studio
 *
 * Runs the real `keyline studio` against ./tokens.json (copied to a temp
 * folder, so a stray save can't touch it), opens each section in headless
 * system Chrome and writes .documints/public/studio/<section>.png. Fails if
 * the page throws, so a broken Studio can't produce screenshots that look
 * fine. Re-run it whenever Studio's UI changes.
 *
 * Needs keylinejs and @keylinejs/studio built (`yarn build` at the root).
 */
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(here, "../..");
const keylineBin = path.resolve(docsRoot, "../keyline/bin/index.js");
const outDir = path.join(docsRoot, ".documints/public/studio");

// Not 5700 (Studio's default), so a Studio you're running isn't disturbed.
const PORT = Number(process.env.PORT ?? 5791);
const BASE = `http://localhost:${PORT}`;

/** [file name, Studio path, set up the page before the shot] */
type Shot = [
  name: string,
  route: string,
  setup?: (page: import("playwright").Page) => Promise<void>
];

const SHOTS: Shot[] = [
  ["overview", "/config/overview"],
  ["foundations", "/config/foundations"],
  ["color-palette", "/config/color/palette"],
  ["color-roles", "/config/color/roles"],
  ["type", "/config/type"],
  ["space", "/config/space"],
  ["sizes", "/config/sizes"],
  ["radius", "/config/radius"],
  ["breakpoints", "/config/breakpoints"],
  ["containers", "/config/containers"],
  ["layers", "/config/layers"],
  ["motion", "/config/motion"],
  ["focus", "/config/focus"],
  [
    "color-palette-dark",
    "/config/color/palette",
    async (page) => {
      await page.getByRole("button", { name: /^Light mode; switch to dark/ }).click();
    }
  ]
];

async function waitForServer(timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Studio didn't start on ${BASE} within ${timeoutMs / 1000}s`);
}

// A fixed folder name: Studio's top bar shows the path, so a random one
// would change every image on every run.
const project = path.join(tmpdir(), "keyline-docs-studio", "acme");
rmSync(project, { recursive: true, force: true });
mkdirSync(path.join(project, ".keyline"), { recursive: true });
cpSync(path.join(here, "tokens.json"), path.join(project, ".keyline/tokens.json"));

const studio = spawn(process.execPath, [keylineBin, "studio", "--port", String(PORT)], {
  cwd: project,
  stdio: ["ignore", "inherit", "inherit"]
});

let failed = false;
try {
  await waitForServer();
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const [name, route, setup] of SHOTS) {
      // A fresh context per shot: mode and nav state don't carry over.
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        colorScheme: "light"
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      // Not "networkidle": Studio keeps a connection open to watch tokens.json.
      await page.goto(BASE + route, { waitUntil: "load" });
      await page.getByRole("button", { name: "Save", exact: true }).waitFor();
      await page.waitForTimeout(800); // hydration, previews and fonts
      await setup?.(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400); // let transitions settle
      if (errors.length) {
        throw new Error(`${route} logged errors:\n  ${errors.join("\n  ")}`);
      }

      const file = path.join(outDir, `${name}.png`);
      await page.screenshot({ path: file });
      console.log(`✓ ${path.relative(docsRoot, file)}`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
} catch (error) {
  failed = true;
  console.error(error);
} finally {
  studio.kill();
  rmSync(project, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
