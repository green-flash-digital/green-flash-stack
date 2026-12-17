/**
 * Checks the built docs site before it ships:
 *
 *   node scripts/check-build/check.ts
 *
 * Run it after `yarn build`. It fails (exit 1) when:
 *
 * - a page is missing: every *.doc.md / *.doc.mdx file under docs/ should
 *   produce one index.html, plus the home page and 404.html
 * - an internal link is broken: every href="/..." in the built HTML must point
 *   at a page or file that exists in .documints/static (anchors aren't checked)
 *
 * CI runs it on every pull request and the deploy workflow runs it before
 * uploading, so a broken docs build never reaches keyline.greenflash.digital.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const docs = path.join(root, "docs");
const site = path.join(root, ".documints/static");

function walk(dir: string, keep: (file: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, keep);
    return keep(full) ? [full] : [];
  });
}

const problems: string[] = [];

if (!existsSync(site)) {
  console.error(`No build at ${path.relative(root, site)}. Run \`yarn build\` first.`);
  process.exit(1);
}

// ---- every doc page was built ------------------------------------------------

const sources = walk(docs, (file) => /\.doc\.mdx?$/.test(file));
const pages = walk(site, (file) => file.endsWith("index.html"));
if (pages.length < sources.length) {
  problems.push(
    `Expected a page for each of the ${sources.length} doc files, but only ${pages.length} index.html files were built.`
  );
}
for (const required of ["index.html", "404.html"]) {
  if (!existsSync(path.join(site, required))) problems.push(`Missing ${required}.`);
}

// ---- every internal link resolves --------------------------------------------

function resolves(href: string): boolean {
  const pathname = decodeURIComponent(href.split(/[?#]/)[0]).replace(/\/+$/, "");
  if (pathname === "") return true;
  const target = path.join(site, pathname);
  if (existsSync(target) && statSync(target).isFile()) return true;
  return existsSync(path.join(target, "index.html")) || existsSync(`${target}.html`);
}

let links = 0;
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const from = "/" + path.relative(site, path.dirname(page));
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (href.startsWith("//")) continue; // protocol-relative: external
    links++;
    if (!resolves(href)) problems.push(`${from}: broken link to ${href}`);
  }
}

if (problems.length > 0) {
  console.error(`✗ Docs build check failed with ${problems.length} problem(s):\n`);
  for (const problem of [...new Set(problems)]) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(`✓ ${pages.length} pages built, ${links} internal links checked.`);
