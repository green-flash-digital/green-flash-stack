import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { build as bundle } from "esbuild";

import { addUtil, Keyline, TokensFileSchema } from "../src/Keyline.js";
import { focusRing } from "../src/runtime/built-ins/makeFocusRing.js";
import { semanticColor } from "../src/runtime/built-ins/makeSemanticColor.js";
import { utilFileContents, writeProject } from "../src/scaffold.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tests = path.resolve(__dirname, "../src/__tests__");
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

// The build: found from the working directory, like `keyline build`
for (const project of ["project", "acme"]) {
  process.chdir(path.resolve(tests, project));
  if (!(await new Keyline({ logLevel: "warn", env: "development" }).build())) process.exit(1);
}

// Scaffolding: `keyline init` + `keyline add util` write what they should
const tmp = await mkdtemp(path.join(os.tmpdir(), "keyline-scaffold-"));
try {
  const { keylineDir } = await writeProject(tmp, "acme");
  const again = await writeProject(tmp, "acme");
  if (again.skipped[0] !== "tokens.json") fail("writeProject overwrote tokens.json");
  const { name, util, file } = await addUtil(keylineDir, "drop-shadow");
  if (name !== "dropShadow" || util !== "makeDropShadow")
    fail(`addUtil named it ${name} / ${util}`);
  const tokens = JSON.parse(await readFile(path.resolve(keylineDir, "tokens.json"), "utf8"));
  if (!TokensFileSchema.safeParse(tokens).success) fail("scaffolded tokens.json doesn't validate");
  if (JSON.stringify(tokens.custom) !== '{"dropShadow":{}}')
    fail("addUtil didn't add custom.dropShadow");
  if ((await readFile(file, "utf8")) !== utilFileContents("dropShadow", "acme")) {
    fail("addUtil wrote an unexpected utils/dropShadow.ts");
  }
  for (const [bad, why] of [
    ["drop-shadow", "duplicate"],
    ["focus-ring", "built-in name"],
    ["color", "built-in name"],
    ["rem", "built-in util"],
    ["2x", "not camelCase"]
  ]) {
    const refused = await addUtil(keylineDir, bad).then(
      () => false,
      () => true
    );
    if (!refused) fail(`addUtil accepted "${bad}" (${why})`);
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}

// Fonts and text styles: roles, plain weights, generic fallbacks, em spacing
const generated = path.resolve(tests, "project/.keyline/_generated");
const rootCss = await readFile(path.resolve(generated, "root.css"), "utf8");
for (const expected of [
  '--documints-font-family-mono: "JetBrains Mono", ui-monospace',
  "--documints-font-weight-bold: 700;",
  "--documints-text-heading: var(--documints-font-weight-bold) 2rem/1.2 var(--documints-font-family-sans);",
  "--documints-text-heading-letter-spacing: -0.02em;"
]) {
  if (!rootCss.replace(/\s+/g, " ").includes(expected)) fail(`root.css is missing ${expected}`);
}
if (rootCss.includes("font-weight-thin")) fail("root.css has a weight no font is loaded in");

// Container queries: names and widths as variables; the queries write px themselves
for (const expected of [
  "--documints-container-name-card: card;",
  "--documints-container-width-md: 480px;",
  "--documints-radius-md: 8px;",
  "--documints-layer-dropdown: 100;",
  "--documints-layer-tooltip: 500;",
  "--documints-duration-base: 200ms;",
  "--documints-easing-enter: cubic-bezier(0, 0, 0, 1);",
  "--documints-duration-base: 300ms;",
  "@media (prefers-reduced-motion: reduce)",
  "--documints-duration-slow: 0.01ms;",
  "--documints-focus-ring-color: var(--documints-semantic-interactive);",
  "--documints-focus-ring-width: 2px;"
]) {
  if (!rootCss.includes(expected)) fail(`root.css is missing ${expected}`);
}
const { makeContainer, makeContainerQuery, makeFocusRing, makeGutter, makeTransition } =
  await import(path.resolve(generated, "index.ts"));
if (makeContainer("card") !== "container: card / inline-size;")
  fail(`makeContainer wrote ${makeContainer("card")}`);
const query = makeContainerQuery({ name: "sidebar", from: "sm", to: "lg" });
if (query !== "@container sidebar (min-width: 320px) and (max-width: 639px)")
  fail(`makeContainerQuery wrote ${query}`);
if (makeGutter(2) !== "8px") fail(`makeGutter (toData) wrote ${makeGutter(2)}`);
const fade = makeTransition(["opacity", "transform"], "fast", "exit");
if (
  fade !==
  "opacity var(--documints-duration-fast) var(--documints-easing-exit), transform var(--documints-duration-fast) var(--documints-easing-exit)"
)
  fail(`makeTransition wrote ${fade}`);
if (rootCss.lastIndexOf("prefers-reduced-motion") < rootCss.lastIndexOf('[data-theme="glass"]'))
  fail("root.css's reduced-motion block must come after the theme blocks");

const inset = makeFocusRing({ inset: true });
if (
  inset !==
  "outline: var(--documints-focus-ring-width) solid var(--documints-focus-ring-color); outline-offset: calc(-1 * (var(--documints-focus-ring-width) + var(--documints-focus-ring-offset)));"
)
  fail(`makeFocusRing wrote ${inset}`);

// The focus ring is checked: a real color, 3:1 on every surface, 2px
const ringConfig = TokensFileSchema.parse({
  prefix: "x",
  color: {
    palette: { ink: { hex: "#111111" }, paper: { hex: "#ffffff" }, mist: { hex: "#eeeeee" } }
  },
  semantic: {
    page: { light: "paper", dark: "ink" },
    text: { light: "ink", dark: "paper", on: "page" }
  },
  focusRing: { color: "mist", width: 1 }
});
const ringCodes = focusRing.check!({
  config: ringConfig,
  vars: {},
  all: { color: { ink: "#111111", paper: "#ffffff", mist: "#eeeeee" } },
  mode: "light"
}).map((p) => p.code);
if (JSON.stringify(ringCodes) !== '["focus-ring-thin","focus-ring-contrast"]')
  fail(`focus ring check found ${JSON.stringify(ringCodes)}`);
const unknown = focusRing.check!({
  config: { ...ringConfig, focusRing: { color: "nope", width: 2, offset: 2 } },
  vars: {},
  all: { color: {} },
  mode: "light"
});
if (unknown[0]?.code !== "focus-ring-unknown-color") fail("focus ring accepted an unknown color");

// base.contrastCheck sets how strict both contrast checks are: warn (the
// default), error (the build fails) or off. Ring thickness isn't contrast.
const contrastLevels = (contrastCheck?: "error" | "warn" | "off") => {
  const config = TokensFileSchema.parse({
    ...ringConfig,
    base: contrastCheck ? { contrastCheck } : {},
    semantic: { ...ringConfig.semantic, faint: { light: "mist", dark: "ink", on: "page" } }
  });
  const args = {
    config,
    vars: {},
    all: { color: { ink: "#111111", paper: "#ffffff", mist: "#eeeeee" } },
    mode: "light" as const
  };
  return [...focusRing.check!(args), ...semanticColor.check!(args)].map(
    (p) => `${p.code}:${p.level}`
  );
};
const contrastCases: [Parameters<typeof contrastLevels>[0], string[]][] = [
  [
    undefined,
    ["focus-ring-thin:warning", "focus-ring-contrast:warning", "semantic-contrast:warning"]
  ],
  ["error", ["focus-ring-thin:warning", "focus-ring-contrast:error", "semantic-contrast:error"]],
  ["off", ["focus-ring-thin:warning"]]
];
for (const [contrastCheck, expected] of contrastCases) {
  const found = contrastLevels(contrastCheck);
  if (JSON.stringify(found) !== JSON.stringify(expected))
    fail(`contrastCheck ${contrastCheck ?? "(default)"} found ${JSON.stringify(found)}`);
}

// Apps bundle only the utils they use: each built-in's runtime half, never
// its build half (toVars, checks) or what that imports (zod, chroma). This
// breaks if a definition stops being a plain object (a call such as
// defineUtil(...) can't be dropped) or core loses sideEffects: false.
async function bundleApp(utils: string[]) {
  const result = await bundle({
    stdin: {
      contents: `import { ${utils.join(", ")} } from "./.keyline/_generated/index.js";\nconsole.log(${utils.join(", ")});`,
      resolveDir: path.resolve(tests, "project"),
      loader: "ts"
    },
    bundle: true,
    minify: true,
    format: "esm",
    platform: "browser",
    write: false,
    metafile: true,
    logLevel: "silent"
  });
  // The files that made it into the output (metafile.inputs also lists
  // files that were read and then tree-shaken away)
  const [output] = Object.values(result.metafile.outputs);
  return {
    bytes: result.outputFiles[0].contents.length,
    text: result.outputFiles[0].text,
    inputs: Object.entries(output.inputs)
      .filter(([, { bytesInOutput }]) => bytesInOutput > 0)
      .map(([input]) => input)
  };
}
const MAX_SINGLE_UTIL_BYTES = 3000;
const single = await bundleApp(["makeSpace"]);
if (single.bytes > MAX_SINGLE_UTIL_BYTES)
  fail(
    `An app using only makeSpace bundles ${single.bytes} bytes (limit ${MAX_SINGLE_UTIL_BYTES})`
  );
const many = await bundleApp([
  "makeColor",
  "makeSemanticColor",
  "makeText",
  "makeFocusRing",
  "makeTransition",
  "makeFontFamily",
  "makeContainerQuery"
]);
for (const heavy of [
  "zod",
  "chroma-js",
  "schema.tokens-file",
  "color/contrast",
  "color/variants"
]) {
  const found = [single, many].some((b) => b.inputs.some((input) => input.includes(heavy)));
  if (found) fail(`An app bundle includes build-time code: ${heavy}`);
}
// tokens.json never reaches an app: a util gets its own vars and its
// `toData`, written in. "semantic" and "breakpoint" are tokens.json keys none
// of these utils needs.
for (const key of ["semantic", "breakpoint"]) {
  if (single.text.includes(key)) fail(`An app using only makeSpace bundles tokens.json ("${key}")`);
}

// Easings are checked
const easingIssues = TokensFileSchema.safeParse({
  prefix: "x",
  motion: { easing: { ok: "ease-out", bad: "cubic-bezier(1.5, 0, 0, 1)", junk: "bouncy" } }
}).error?.issues.map((issue) => issue.path.join("."));
if (JSON.stringify(easingIssues) !== '["motion.easing.bad","motion.easing.junk"]')
  fail(`easing check found ${JSON.stringify(easingIssues)}`);

// The project's JSON Schema knows its fonts and each font's weights
const projectSchema = JSON.parse(
  await readFile(path.resolve(generated, "tokens.schema.json"), "utf8")
);
const textSchema = projectSchema.properties.text.additionalProperties;
if (JSON.stringify(textSchema.properties.font.enum) !== '["sans","mono"]')
  fail("tokens.schema.json doesn't list the project's fonts for text.*.font");
const monoWeights = textSchema.allOf.find(
  (rule: { if: { properties: { font: { const: string } } } }) =>
    rule.if.properties.font.const === "mono"
)?.then.properties.weight.enum;
if (JSON.stringify(monoWeights) !== '["regular","bold"]')
  fail("tokens.schema.json doesn't limit mono's text styles to mono's weights");

// Text styles are checked against fonts
const fontsFile = {
  prefix: "x",
  font: { sans: { name: "Inter", weights: ["regular", "bold"] } },
  text: {
    body: { font: "sans", weight: "regular", size: 16, lineHeight: 1.5 },
    code: { font: "mono", weight: "regular", size: 14, lineHeight: 1.5 },
    hero: { font: "sans", weight: "black", size: 48, lineHeight: 1.1 }
  }
};
const fontIssues = TokensFileSchema.safeParse(fontsFile).error?.issues.map(
  (i) => `${i.path.join(".")}: ${i.message}`
);
for (const expected of [
  'text.code.font: "mono" isn\'t a font (sans).',
  'text.hero.weight: sans (Inter) isn\'t loaded in "black"; it has regular, bold.'
]) {
  if (!fontIssues?.includes(expected))
    fail(`expected "${expected}", got ${JSON.stringify(fontIssues)}`);
}
