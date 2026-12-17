/**
 * Measures what keyline adds to an app, for the "Small by design" section on
 * the home page and the Bundle Size reference page:
 *
 *   node scripts/bundle-size/measure.ts
 *
 * The design system measured is this site's own, @documints/tokens. Each case
 * is a tiny app that imports some utils and calls them; esbuild bundles it for
 * the browser, minified and tree-shaken, the way a production build would.
 * Sizes are the output bytes and the bytes after gzip -9. root.css is
 * measured as written by `keyline build`, not minified.
 *
 * Re-run after changing @keylinejs/core or the docs' tokens, and update the
 * numbers in docs/index.doc.mdx and docs/reference/bundle-size.doc.md.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url));
const generated = path.resolve(here, "../../../documints-tokens/.keyline/_generated");
const index = JSON.stringify(path.join(generated, "index.ts"));

const cases: { name: string; code: string }[] = [
  {
    name: "makeSpace only",
    code: `import { makeSpace } from ${index};
console.log(makeSpace(16));`
  },
  {
    name: "7 common utils",
    code: `import { makeColor, makeFocusRing, makeRadius, makeResponsive, makeSemanticColor, makeSpace, makeText } from ${index};
console.log(makeColor, makeFocusRing, makeRadius, makeResponsive, makeSemanticColor, makeSpace, makeText);`
  },
  {
    name: "every util and token",
    code: `export * from ${index};`
  }
];

const kb = (bytes: number) => (bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(1)} KB`);

type Row = { name: string; minified: number; gzipped: number; thirdParty: number };
const rows: Row[] = [];

for (const { name, code } of cases) {
  const result = await build({
    stdin: { contents: code, resolveDir: here, loader: "ts" },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: "esm",
    platform: "browser",
    write: false,
    metafile: true,
    logLevel: "error"
  });
  const output = result.outputFiles[0].contents;
  const inputs = Object.values(result.metafile.outputs)[0].inputs;
  // Bytes in the output that came from a package other than @keylinejs/core.
  const thirdParty = Object.entries(inputs)
    .filter(([file]) => file.includes("node_modules/") && !file.includes("@keylinejs/core"))
    .filter(([file]) => !file.includes("keyline-core"))
    .reduce((sum, [, input]) => sum + input.bytesInOutput, 0);
  rows.push({
    name,
    minified: output.byteLength,
    gzipped: gzipSync(output, { level: 9 }).byteLength,
    thirdParty
  });
}

const css = readFileSync(path.join(generated, "root.css"));
const tokens = new Set(
  css
    .toString()
    .match(/^\s*--[\w-]+(?=:)/gm)
    ?.map((name) => name.trim())
).size;
rows.push({
  name: `root.css (${tokens} tokens)`,
  minified: css.byteLength,
  gzipped: gzipSync(css, { level: 9 }).byteLength,
  thirdParty: 0
});

const width = Math.max(...rows.map((row) => row.name.length));
console.log(
  `${"".padEnd(width)}   ${"size".padStart(8)}  ${"gzipped".padStart(8)}  ${"3rd-party".padStart(9)}`
);
for (const row of rows) {
  console.log(
    `${row.name.padEnd(width)}   ${kb(row.minified).padStart(8)}  ${kb(row.gzipped).padStart(8)}  ${kb(row.thirdParty).padStart(9)}`
  );
}
