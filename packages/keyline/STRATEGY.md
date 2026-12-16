# Keyline strategy

_Last updated: 2026-12-15. This document replaces earlier planning notes. The components plan in [PLAN.md](./PLAN.md) is **tabled** until core and the theme API are final._

## What keyline is

> A fully type-safe set of utilities that bridges the declarative nature of design tokens with the fluid nature of software development.

You change a token once, semantically, and it updates everywhere. The type system catches every place a change would break something, so there are no silent visual regressions.

Keyline formalizes a typed-utility pattern that has been used in production products for about five years. It's built first for my own projects, but it should be centralized and formal enough that every project uses it the same way. The goal is to describe a themeable UI once, declaratively, and move on.

## Principles

1. **The types do the work.** A util only accepts token names that exist. Renaming or removing a token causes a type error at every place it's used. Types come straight from the token data; nobody writes a generic to describe their own tokens.
2. **Two tiers of utils.**
   - **Atomic** utils return a CSS custom property: `makeColor("primary-100")` returns `var(--p-color-primary-100)`. Examples: `makeColor`, `makeSpace`, `makeRadius`.
   - **Composed** utils hide the parts of CSS that are tedious to write but well understood: media and container queries, shadows, bevels, focus rings. They're built from token values and atomic utils. Examples: `makeResponsive`, `makeFocusRing`, `makeShadow`, `makeBevel`.
3. **Simple and light.** One concept to learn (`defineUtil`). A util is a plain function that **always returns a string**; there's no theme object, chaining or runtime setup. Simplicity wins over bundle-size tricks: tree-shaking isn't a goal, because the library is tiny.
4. **Values are data; utils are code.** Every token value lives in `tokens.json`: built-in sections, which Studio edits, and `custom`, which Studio ignores. Each util is defined once, in one file, that says how its values become CSS variables and what the util is. Studio never writes TypeScript.
5. **Generated output is transparent and local.** It lives in the project's own `.keyline/_generated/`, is readable, and is git-ignored: `root.css`, `tokens.ts` (each util's token names written out as literal unions), one `make<Name>.ts` per util, and an `index.ts` that re-exports them. Apps import utils from `_generated/`.
6. **The tokens package is the unit you share.** A project's utils, CSS variables and shareable utils reach other apps by publishing a tokens package, as `@documints/tokens` does.
7. **The config defines the tokens; themes only supply values.**
   - Every theme must give a value to every token, so a util call that type-checks is valid under every theme.
   - A new token, such as `bright-green`, is added to the config, and then every theme has to define it.
8. **One design system per `.keyline/`.** Each project's utils are typed by its own tokens only. Two design systems can coexist in one app (for example documints chrome around a project's previews) without their token names colliding. There's no global registry.

## The util API

_Replaces `createTheme(tokens).use(…)` (Phase 2), decided 2026-12-15: inference across chained `.use` calls, with tokens from both JSON and code, was the source of most of the type complexity._

A util is one file with one `defineUtil` call. Built-ins (`makeColor`, `makeSpace`, …) are `defineUtil` too, with no extra API: each reads its own section of `tokens.json` and exports a type generic over the project's token names (`MakeColor<Tokens>`), which the generated file uses because the library can't import a project's `_generated/tokens.ts`.

```jsonc
// .keyline/tokens.json
{
  "prefix": "acme",
  "base": { "fontSize": 16, … },
  "color": { … },                       // built-in sections: Studio edits these
  "custom": {                           // your utils' values: Studio ignores these
    "radius": { "sm": 4, "md": 8, "full": 9999 },
    "focusRing": { "thin": 2, "thick": 4 }
  }
}
```

```ts
// .keyline/utils/radius.ts
import { defineUtil } from "@keylinejs/core";
import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "radius", // the CSS name (--acme-radius-*) and the key under tokens.json `custom`
  // build time: the whole tokens.json → this util's CSS variables
  toVars: (config) =>
    Object.fromEntries(Object.entries(config.custom.radius).map(([name, px]) => [name, `${px}px`])),
  // what toVars returned, then helpers ({ config, cssVar, prefix }) → the util; it must return a string
  toUtil:
    (vars, { cssVar }) =>
    (size: Token<"radius">) =>
      cssVar(size)
});
```

```ts
// .keyline/utils/focusRing.ts: a composed util, using another util
import { makeColor } from "../_generated/makeColor.js";

export default defineUtil({
  name: "focusRing",
  toVars: (config) => …,
  toUtil: (vars, { cssVar }) => (width: Token<"focusRing">, options?: { color?: Token<"color"> }) =>
    `outline: ${cssVar(width)} solid ${makeColor(options?.color ?? "primary")}`
});
```

```ts
// a built-in that reads tokens.json at runtime
export default defineUtil({
  name: "base",
  toVars: (config) => ({ "font-size": `${config.base.fontSize}px` }),
  toUtil:
    (vars, { config }) =>
    (px: number) =>
      `${px / config.base.fontSize}rem`
});
```

The build writes, into `_generated/`:

```ts
// tokens.ts: every util's token names, written out
export type Tokens = {
  color: "primary" | "neutral-900";
  focusRing: "thin" | "thick";
  radius: "sm" | "md" | "full";
};
export type Token<N extends keyof Tokens> = Tokens[N];

// makeRadius.ts: the util, with its vars written in
import definition from "../utils/radius.js";
export const makeRadius = definition.toUtil(
  { sm: "4px", md: "8px", full: "9999px" },
  {
    prefix: "acme",
    cssVar: (token) => `var(--acme-radius-${token})`
  }
);
```

Plus `index.ts`, which re-exports every `make<Name>`, and `root.css`.

- **`toUtil` returns the util.** `makeRadius` is exactly the function `toUtil` returns, so its type is exactly the signature you wrote.
- **`toUtil`'s arguments:** first `vars`, typed as whatever `toVars` returned; then the helpers `{ cssVar, prefix, data }`. When `toVars` writes its names out, `cssVar` only accepts those names. `data` is what the optional `toData(config)` returned (plain JSON, typed by its return; decided 2026-12-16 over `uses: [<util>]`, which passed other utils' vars untyped). `toData` sits beside `toVars`, not before it: whatever it returns ships, so it holds only what `toUtil` reads. `toUtil` never gets `tokens.json`: an app carries only each util's vars and data. Factories are typed with `CreateMake<Make, Vars, Data>`.
- **Token names come from the real data.** The build runs `toVars` on `tokens.json` and writes the resulting names out as a union (`Token<"radius">`). Renaming a token in `tokens.json` causes a type error at every call site after the next build.
- **Always a string.** The util must return a string, or `defineUtil` is a type error.
- **Light at runtime.** Nothing is computed when the app loads: `vars` (and `toData`'s result, if any) are written into each generated file; `tokens.json` itself never reaches an app. Heavy build-time code (chroma, for color variants) stays behind a lazy import in `toVars`.
- **Explicit:** `keyline add util radius` creates `utils/radius.ts` and an empty `custom.radius`. The build reads every file in `.keyline/utils/`.
- **`check`** (optional, any util): build-time problems with the values, `({ config, vars, all }) => [{ level, message, path }]`. The built-ins use it for the grid and contrast.
- **Errors:** a util whose `name` doesn't match its file, a name that isn't camelCase or collides with a built-in, a `toVars` or `check` that throws, a token name that isn't kebab-case, or a file without `export default defineUtil(…)`. A `custom` key with no util file is a warning. A util needs no `custom` entry at all if it has no values.
- **Shareable utils** ship as definition files in a tokens package; the consuming project re-exports them from its `utils/` and provides their values under `custom`. _(To prove in the rework.)_
- **Composed utils return CSS strings** for use in Linaria templates.

**Why the build writes token names out:** a JSON import keeps key names but widens values, and derived names (`primary-50 … primary-900`, space steps) can't be typed from JSON at all. Writing the final names as literal unions means the types are plain data, with no inference to get wrong. A prototype (`makeRem`, `makeColor`, `makeRadius`, a composed `makeFocusRing` with options) type-checks, and each expected error fires: an unknown token, an unknown option value, an unknown option, a util that returns a number, a `tokens.json` value that doesn't exist, and `cssVar` with a name `toVars` didn't return.

## Theming

**One config, many themes.** A config defines the complete set of tokens, for example a color palette that includes `bright-green` and `super-warning`. Any number of named themes are built from that exact config, for example `acme-bright` and `acme-glass`.

- **Themes must be complete.** Each theme supplies a value for **every** token in the config. A theme can't add tokens, can't remove tokens, and can't leave a value out. A missing value is a build error (and, where possible, a type error).
- **Themes are value sets in `tokens.json`,** so Studio edits them and utils don't change: they return `var()` references, and only the values behind them change. Because `custom` values are in `tokens.json` too, a theme can override them as well.
- **Switching happens at runtime,** between the themes of one config, using scoped CSS: `[data-theme="acme-glass"] { … }` in one stylesheet.
- **Single-theme output:** a build can also emit just one theme's CSS, for a single-client deployment.
- **A different set of tokens means a different config,** and that's a different tokens package. Two packages coexist through principle 8.

**Light and dark modes**

- Light is each theme's base. Dark is optional.
- If a theme defines dark values, dark **inherits every light value unless it overrides that value**.
- `makeLightDark(light, dark)` is the built-in util for choosing values per mode, mirroring CSS `light-dark()`.

**Decided 2026-12-15 (Phase 3)**

- **The top-level values are the default theme.** Each named theme in `tokens.json` → `themes.<name>` lists only what it changes and inherits the rest. Completeness is checked on the output, not the input: the build runs every util's `toVars` per theme and requires exactly the default's set of CSS variables, so a theme that would add or drop a token (e.g. a palette color with a different variant list) is a build error.
- **Dark mode overrides colors only** (`dark.color` at the top level or in a theme). A color that differs in dark is emitted as `light-dark(<light>, <dark>)`, so it follows `color-scheme` and the OS setting with no extra selector, the same way `semantic` already works. (CSS `light-dark()` only accepts colors, which is why dark can't override space, radius or custom values.)

## Studio

- Studio is a **local editor** for the built-in sections of `tokens.json` and each theme's values, launched with `keyline studio`. It ignores `custom` and any key it doesn't know.
- Studio never writes TypeScript. The old `wrapConfig` / `defineTokensConfig` output goes away.
- After saving, Studio runs the build (or `keyline dev` does), so the app's types update.
- **Live previews without the CLI:** the built-ins' `toVars` are pure, so Studio can run them in the browser.
- Hosted SaaS stays an open option but isn't being built. Its code (auth, D1 database, projects, the Cloudflare worker) and `BUSINESS-PLAN.md` are removed in Phase 5; git history keeps them.

### SaaS stance

Don't build toward SaaS now; keep the door open with choices that cost almost nothing.

- **Why not now:** keyline's value (typed utils, theme rules) is local and free. A hosted product could only sell what needs a server: collaboration, syncing, publishing. Most ideas in the business plan target in-house design-system teams, which is a different and crowded market.
- **The one idea that fits:** a hosted editor where a client adjusts _their own_ theme's values, with a live preview and your approval, then publishes. Value-only, always-complete themes make this safe to hand to a non-developer.
- **Cheap choices that keep the door open:**
  1. **A pure build core:** compile returns files and diagnostics, with no disk access. The CLI, tests and Studio all use it.
  2. **Values stay as data** (`tokens.json`), separate from util code (`utils/`). Anything hosted would edit values only; code stays in git and never runs on a server.
  3. **Studio storage goes through a small interface,** with only the local-file version implemented.
- **When to revisit:** keyline is in three or more real projects, _and_ non-developers (clients, designers) keep needing to change theme values without going through you.

## The build pipeline

Four steps. **Nothing is written unless every step succeeds.**

1. **Load.** Read and validate `tokens.json` (schema errors become diagnostics). Bundle the util files in `.keyline/utils/`, serving their `_generated/` imports **from memory** so they load before anything is on disk.
2. **Compile** (pure, except running `toVars`). Run every built-in's and util's `toVars` on `tokens.json`; check the results (grid, contrast, names); produce `root.css`, `tokens.ts`, one `make<Name>.ts` per util, `index.ts`, `tokens.schema.json` and `.gitignore`. Returns `{ files, diagnostics, ok }`.
3. **Report.** Print diagnostics; stop on errors.
4. **Write.** Format, then write every file together. Exit non-zero on failure.

**Dev:** rebuild when `tokens.json`, a util file, or anything a util file imports changes (load returns the input list).

**Diagnostics:** unreadable or invalid `tokens.json`, a util file that doesn't build or whose `toVars` throws, `custom` keys and util files that don't match, duplicate or reserved names, off-grid values (`base.gridCheck`), and semantic contrast.

## Phases

Each phase ends with a check-in.

### Phase 1: a build pipeline you can trust (done)

- The build is split into load → compile → report → write, with a pure compile.
- Validate everything before writing anything; write in one go; exit non-zero on failure.
- `dev` watches every input file.
- Fixed `@keylinejs/core` package metadata (browser entry, `sideEffects`).
- Prettier replaced by the oxfmt API.

### Phase 2: the theme API (done, superseded by 2b)

- `createTheme(tokens).use(…)` in `src/theme/`, exported as `@keylinejs/core/theme` (no Node dependencies).
- The four-step build in `src/build/`; `keyline build` and `keyline dev` use it for any `.keyline/` with a `theme.ts`. Projects without one still use the legacy build (`src/build-legacy/`) until they migrate.
- `scales` in the token schema. The build also writes `_generated/tokens.schema.json`, and `tokens.json` points `$schema` at it, so editors validate tokens.json offline with the installed version's schema.
- Each built-in is one file (`src/theme/built-ins/make*.ts`) that owns its tokens from tokens.json, its checks, and its util; the build loops over them.
- All 14 built-ins ported as shareable utils: makeColor, makeSemanticColor, makeLightDark, makeSpace, makeSize, makeResponsive, makeFontFamily, makeFontWeight, makeFontVariant, makeCustom, makeRem, makePx, makeReset, makeVisuallyHidden.
- CSS parity verified against both existing packages: documints-tokens matches all 89 variables; @keylinejs/studio-tokens matches all but its own custom `makeBorder` template (a `scales` entry once migrated).
- Semantic contrast is checked where it matters: a role with `on` (text on a surface) must keep 4.5:1 against it in light and in dark mode. The old light-vs-dark comparison is gone.
- The core and CLI READMEs describe the theme API.
- `keyline init` creates `tokens.json` + `theme.ts` and builds; `keyline add util <name>` adds an empty `scales.<name>` and `make<Name>` to `theme.ts`. `keyline add template` is gone.

### Phase 2b: `defineUtil` and the tokens.json reshape (done)

- Replace `createTheme`/`.use`/`theme.ts` with `defineUtil` and generated `make<Name>.ts` files; port the 14 built-ins to the same shape (`makeCustom` goes away: `custom` is now where your own utils' values live).
- Reshape `tokens.json` to one section per namespace: `prefix`, `base { fontSize, grid, gridCheck }`, `color { vibe, palette }`, `semantic`, `space { steps } | { values }`, `size`, `breakpoint`, `font { family, variant }`, `custom`.
- `runtime.strict` / `suppressStrictWarnings` become `base.gridCheck: "error" | "warn" | "off"` (default `"error"`), actually checked: size values, manual space values and px values must be divisible by the grid.
- Enforce kebab-case token names; remove unused settings (`font.source`, old variant schemas).
- Fix: named color variants use their names; a hue color without a `vibe` is an error; one space default (10).
- The old schema stays for Studio until Phase 5.
- **Done 2026-12-15:** `src/runtime/` (`defineUtil`; 13 built-ins, each a plain `defineUtil` with a `Make<Name><Tokens>` type) exported as `@keylinejs/core/runtime`; `src/schemas/schema.tokens-file.ts`; the build bundles `.keyline/utils/*.ts`, serving `_generated/*` from memory, and writes `config.ts`, `tokens.ts`, `make<Name>.ts`, `index.ts`, `root.css`. `keyline init` writes `tokens.json` only; `keyline add util` writes `utils/<name>.ts` + `custom.<name>` and builds. `keyline dev` also rebuilds when a util file is added or deleted.
- Font weights are named by weight (`regular`, `semi-bold`); italic styles are gone, since they never made a token. Variant names in a list can't be `base`. Breakpoint `ultraWide` is `ultra-wide`; `base-baseline-grid` is `base-grid`.
- Verified: documints' 89 legacy CSS variables match exactly (after the renames above); the test project's 27 expected type errors; 17 failure cases through the CLI (exit 1, nothing written, no temp files); `keyline init` → `add util` → build → app typecheck end to end; `dev` picks up new and deleted util files; the JSON schema validates in editors; the legacy build's output for documints-tokens and @keylinejs/studio-tokens is unchanged.

### Phase 3: theming (done)

- Named themes from one config, each required to define every token.
- Optional dark mode per theme, inheriting light values unless overridden.
- Runtime-scoped CSS (`[data-theme=…]`), plus single-theme output.
- **Done 2026-12-15** (decisions under Theming above):
  - `tokens.json` gains `dark { color }` and `themes.<name> { base, color, semantic, space, size, breakpoint, font, custom, dark }`. Overrides are partial and validated after merging (`src/build/themes.ts`): `hue`/`hex` and `steps`/`values` replace each other, arrays replace, objects merge. `default` is reserved; `prefix` can't be themed.
  - Compile runs every util's `toVars` per theme and mode, errors when a theme's tokens differ from the default's (`theme-tokens`), and runs every `check` per theme and mode. `check` receives `mode`; the semantic contrast check uses it. Problems inherited from the default aren't repeated.
  - Output: `root.css` is unchanged without themes. With themes: `:root, [data-theme="default"]`, then per theme only the changed values plus every `var()` value (custom properties resolve `var()` where declared). `_generated/themes/<name>.css` for single-theme apps. `Theme` type and `themes` list exported.
  - Verified: 14 failure/edge cases through the CLI, each with one clear message; type tests for `Theme`; documints-tokens `root.css` byte-identical; Studio typecheck and tests.

### Phase 4: adopt in documints-tokens (done)

- Migrate it with no workarounds; its custom templates become util files in `.keyline/utils/` (or shareable utils it exports).
- Then migrate `@keylinejs/studio-tokens` and delete its custom build script.
- **Done 2026-12-15:**
  - documints-tokens (3c326cf): `tokens.json` in the new shape, `utils/layout.ts` (`makeLayout`, px → rem), `config.ts` and the hand-written `index.*` gone. documints itself uses `makeLayout("x")` and `semi-bold`.
  - @keylinejs/studio-tokens (c3c819b): `utils/layout.ts` and `utils/radius.ts`; its `scripts/` and `config.ts` deleted; `build` is just `keyline build`, and it exports `_generated/` directly. Studio uses the new names.
  - The legacy build is gone: `src/build-legacy/`, the template built-ins (`src/built-ins/`), `defineTemplate`, `defineTokens`, `createTokenUtils`, `TokenManifest`, the legacy fixture and its test, the `./built-ins`, `./token-utils` and `./bootstrap` exports, and the refactor notes. A `.keyline/` is found by its `tokens.json` only.
  - Verified: CSS parity for both packages (documints-tokens 89/89, studio-tokens 136/136 variables; the only additions are `base-font-size` and `base-grid`); Studio typechecks, its 27 tests pass, and both its builds succeed; rebuilding both packages after the legacy removal changes nothing.
  - Publishing (done after Phase 3): `keyline build --dist <dir>` (and `dev`) compiles `_generated/` + `utils/` to JS + `.d.ts` with the TypeScript API and copies the CSS (`src/build/build.5.dist.ts`); type errors fail the build and keep the previous output. documints-tokens' `build` is now just `keyline build --dist dist`, with no tsconfig of its own for it. Both token packages depend on `@keylinejs/core` via `workspace:*`, so a release pins them to the new core instead of npm's old 0.3.6.

### Phase 5: Studio, rebuilt

Studio edits the built-in sections and theme values in the new layout, runs the build on save, and previews with the pure core. Decided 2026-12-15: **rebuild it simpler** rather than migrate it. Today it keeps its own state model (`studio.state.ts`: generated ids, separate hue/hex maps, auto and manual space copies, converted back on save), splits every section into config + preview + context + controls + content + help, and still reads the old `tokens.json` shape, so it can't open either migrated token package.

**The idea: Studio edits `tokens.json` directly, and the preview is the real build.**

- State is the file itself, validated with `TokensFileSchema`. No conversion layer.
- Every edit runs core's browser-safe `compile()`; its CSS is injected into the preview, so the preview is exactly what `keyline build` makes (themes and dark mode included). Its diagnostics show live (off-grid values, contrast).
- Save writes `tokens.json` and runs the build.
- Layout: a config pane on the left, one preview per section on the right; a top bar with the theme switcher, a light/dark toggle and Save.

| Section      | Edits                               | Preview                                                         |
| ------------ | ----------------------------------- | --------------------------------------------------------------- |
| Color        | vibe, palette, variants             | color cards: variants, values, text contrast                    |
| Semantic     | roles: light, dark, on              | text-on-surface cards, light and dark side by side, with ratios |
| Space & size | grid, steps or values, sizes        | rulers and boxes at real size                                   |
| Typography   | families, weights, variants         | type specimens                                                  |
| Breakpoints  | widths                              | width bars                                                      |
| Base         | prefix, font size, grid, grid check | settings                                                        |
| Themes       | the active theme's overrides        | the same previews, in that theme                                |

`custom` is left out entirely (it belongs to util code).

**Keep:** the local React Router app, `StudioServer`, `keyline studio`, Linaria and @keylinejs/studio-tokens, the input/button/layout components the new UI uses, `@keylinejs/core/color`.

**Remove:** the SaaS code (auth, database, projects, account routes, worker, wrangler, drizzle and migrations, better-auth, `BUSINESS-PLAN.md`); Storybook; the Monaco JSON editor, shiki and the save diff; the style-guide modal and download; the `_versions/` archive; `studio.state.ts`; the old schema (`@keylinejs/core/schemas`) and its space-variant helpers; the per-section preview contexts, controls and help panels; unused icons and components.

**Steps, each ending with a check-in:**

1. Strip everything on the remove list. **Done 2026-12-15 (e404cea):** Studio is a local-only shell (home page, nav, live-reload watcher) with one `vite.config.ts`; `@keylinejs/core/schemas` is gone. Components and icons stay until step 3 shows which the new UI uses; then the rest go.
2. New shell: load and save the new `tokens.json`, live `compile()`, diagnostics panel, theme and mode switchers. **Done 2026-12-15:**
   - `app/studio/`: `studio.context.tsx` (the draft is tokens.json, edited with immer `update()`; dirty tracking; reloads when the file changes on disk unless that would drop edits, then a banner offers to), `studio.compile.ts` (schema → core `compile()` in the browser, without util files, so `custom-unused` is filtered), `StudioPreview` (the live CSS with `:root` scoped to the preview, `data-theme` and `color-scheme` applied), `StudioSection` (editor + problems left, preview right), `StudioDiagnostics`, `StudioTopBar` (theme, mode, Save; Save is off while there are errors), `TokenOverview` (every token by util: the placeholder preview), `tokens.server.ts` (read; save writes the draft as edited, then `buildProject()` with util files, and returns its diagnostics).
   - Core: `buildProject(keylineDir)` returns `{ ok, diagnostics, inputs }` (the CLI's `build` uses it); `@keylinejs/core/client` exports `TokensFileSchema`, `vibePresets` and `DEFAULT_THEME`.
   - Routes: `/config` (loader + save action) → `/config/:section` for the six sections. Studio's dev fixture is in the new shape, with a dark override and a `glass` theme.
3. Sections one at a time: color → semantic → space & size → typography → breakpoints → base. Each preview should show whether the system is accessible, not just what it looks like.
   - **Color, done 2026-12-15:** the preview is a contrast grid. Every palette color and variant, in the selected theme and mode, is graded against a background you pick (any color token, or a custom hex), at a text size and weight you pick. The grades are AA, AAA, and UI (3:1, WCAG 1.4.11). Large text lowers the AA and AAA targets. Each swatch also shows whether black or white text reads best on it, and at what ratio. A summary counts the passes. The editor covers the vibe (type, lightness, chroma within the preset), the palette cards (name, hue or hex, variants as none / scale / named / exact hex), and add and remove. A rename carries through dark, theme and semantic references.
   - Core: `@keylinejs/core/color` has `contrast.ts` (`contrastRatio`, `gradeContrast`, `isLargeText`, `bestTextColor`, `toHex`; it reads the build's `oklch()`). `accessibleTextColor` uses it; its 0.5-luminance cutoff was wrong. `ColorAccessibilityChecker` is deleted; its large-text test was wrong.
   - **Semantic, done 2026-12-15:**
     - Preview, for the selected theme:
       - Each declared pair (role on role) in light and dark mode side by side, painted with the roles' real CSS variables. It shows text at the chosen size, a button outline and an icon, each graded AA / AAA / UI.
       - Every role on every surface, so pairs nobody declared show up too.
       - The roles nothing checks.
     - Editor:
       - Role cards: name, light and dark token (with swatches), On, and an inline ratio per mode.
       - A rename carries through theme overrides and every `on` that names the role.
     - Core: the build's `semantic-contrast` check now uses `gradeContrast`, so Studio and the build report the same ratio. `wcag-contrast.ts` is deleted.
     - Shared: `contrast/ContrastUi` (toolbar, text size and weight, grade badges) and `editor/EditorUi` (layout, name field, theme note).
     - Tests use their own copy of the dev fixture, because Studio edits the live one.
   - **Space & size, done 2026-12-15:**
     - Preview:
       - Each size at real size as a tap or click target, against WCAG 2.5.8 (24px, AA) and 2.5.5 (44px, AAA).
       - An undersized target shows the gap two side by side need (24 − size) and the smallest space step that gives it, drawn with their 24px circles.
       - The space steps on a ruler over the grid, scaled to be readable; off-grid steps are red.
     - Editor:
       - Space as grid steps or exact values, with off-grid values flagged inline.
       - Size cards (name, px and rem, target and grid status). A rename carries through theme overrides.
     - Shell: while the draft has errors, the preview says it's showing the last version that built.
   - **Font schema reworked, 2026-12-15 (user's decision, after an audit before Typography).**
     - The audit found:
       - Families were keyed by typeface (`source-sans-3`), so a theme that swapped the font left a misleading token, and every call site hard-coded the typeface.
       - Weight tokens repeated the family (`source-sans-3-bold` was just 700).
       - `font.variant` clashed with the CSS `font-variant` property, and had no callers.
       - `letterSpacing` units were invisible.
       - The fallback was always a sans stack, even for monospace fonts.
     - Now:
       - `font.<role>` (`sans`, `mono`, `display`: by job) with `{ name, fallback, weights }`. `fallback` is `sans-serif`, `serif`, `monospace` (each expands to a stack) or custom CSS.
       - A top-level `text.<style>` `{ font, weight, size, lineHeight, letterSpacing }`, where letterSpacing is `"-0.02em"` or a number in em.
       - Utils: `makeFontFamily("sans")`, `makeFontWeight("bold")` (any weight some font loads), `makeText("heading")`.
     - Text styles are checked against fonts in two places:
       - The build: the font must exist, and the weight must be loaded.
       - The editor: the build writes a project-specific `_generated/tokens.schema.json` that lists your fonts and each font's weights.
     - Migrated core's fixtures, @keylinejs/studio-tokens (Mulish → sans, Consolas → mono with regular/bold only, Poppins → brand, Geist → display; the unused Inter dropped) and documints-tokens (Source Sans 3 → sans), plus about 90 call sites.
   - **Typography, done 2026-12-15:**
     - Preview: every text style as a specimen, set with the build's own `text` variables, in a semantic pair (default: the `text` role) in light and dark mode.
       - Contrast is graded at the style's own size and weight, so large text gets the lower targets.
       - Size (16px body, under 12px too small), line height (1.5 for body text, WCAG 1.4.8; under 1 collides) and negative tracking at small sizes are checked.
       - A WCAG 1.4.12 text-spacing switch shows the styles under users' spacing overrides.
       - Each font is shown in its weights, with a warning when the browser doesn't have the typeface.
     - Editor:
       - Font cards: role, typeface, fallback (generic or custom), and weight checkboxes. A weight a text style uses can't be unchecked, and a font in use can't be removed.
       - Text style cards: the font, and only that font's weights; size, line height, tracking (em), with inline grades.
       - Renaming carries through themes and references.
     - `NumberInput` is shared (from Space & size).
   - **Step 3b, Studio IA (planned 2026-12-15, before Breakpoints and Base).** After Color, Semantic, Space & size and Typography were built one at a time, the seams showed:
     - The navigation mirrored tokens.json: Base came last, Semantic was split from Color, Space & size bundled two things, and there was no overview.
     - The editors were walls of open cards.
     - The editor and the preview weren't linked.
     - The mode toggle meant different things per page.
     - Problems were listed by path at the bottom, far from their fields.
     - There was too much always-on prose.

     The user picked all four of the problem areas offered, the Overview-first navigation, and list + detail editing. Steps, with a check-in after each:
     1. Navigation and routes:
        - Overview → Foundations → Color (Palette | Roles tabs) → Type → Space → Sizes → Breakpoints.
        - Semantic becomes Color › Roles, and Space & size splits in two.
        - Old URLs redirect, and `/config` lands on Overview (a placeholder at first).
        - Added on the way: the narrow icon bar on the far left is gone. The section nav is the only sidebar: icons and labels, collapsible to icons only, with the choice kept in a cookie so the server renders it the same way.
        - **Done 2026-12-15.** Tabs are routes (`/config/color/palette`, `/config/color/roles`). `/config/color` redirects to its first tab; `semantic`, `typography` and `base` redirect to their new homes.
     2. List + detail editing (done):
        - A shared list (status dot, name, summary, Add) where the selected item opens its form.
        - The selection lives in the URL (`?item=primary`), so the Overview, previews and Back can point at items.
        - Port Palette, Roles, Fonts, Text styles and Sizes.
        - **Done 2026-12-15.** `?item=` is the item's tokens.json path (`color.palette.primary`, `semantic.text`, `font.sans`, `text.body`, `size.button`), so a build diagnostic's path maps straight to its item, and Type's two lists (fonts and text styles, which can share a name) never collide. Each row's dot is the worse of Studio's own check (contrast, target size, text grades, font availability) and the build's diagnostics under that path; its tooltip says why. With no `?item=`, the first item's form is open. Selecting pushes history; renames and removals replace it. Query-only navigation skips the config loaders.
     3. Editor ↔ preview (done): clicking in a preview selects the item, and the selected item is highlighted and scrolled into view.
        - **Done 2026-12-15.** `editor/PreviewItem.tsx`: a `PreviewItem` block per item (palette rows, role pairs and "not checked" chips, text specimens, font families, size targets) selects it on click, and an `ItemLink` on its name does the same by keyboard (role pairs link both the role and the role it's drawn on; matrix row headers link too). The selected block is outlined and scrolled into view, also when a link arrives with `?item=` set. Space steps have no list, so they aren't linked.
     4. Modes (done): previews follow the top bar's mode; comparing both modes side by side is an explicit toggle (Roles, Type).
        - **Done 2026-12-15.** The Studio state holds `compareModes` and derives `previewModes` (the top bar's mode, or light and dark). Roles (pairs, matrix, "not checked" dots, pass count) and Type (specimen panels) draw `previewModes`; a "Light and dark side by side" switch in their toolbars sets it, and it carries across sections. Mode labels show only when comparing. The palette already followed the mode.
     5. Problems at the field (done):
        - Diagnostics are mapped to fields by path and shown inline.
        - The top bar shows a problem count that opens the full list; the bottom panel goes.
        - Hints and legends move behind info icons.
        - **Done 2026-12-15.** `editor/Problems.tsx`: `FieldProblems at=<path>` under a field; `ProblemScope` (wrapping each item's form in ItemList) shows the item's problems no field claimed, so none is lost. Problems are the live build's plus the last save's until the next edit. `StudioProblems` in the top bar: a count that opens every problem, each linking to its item (`problemLocation` drops theme and dark prefixes). The bottom panel is gone from sections (Overview keeps it until step 6). `editor/InfoTip.tsx`: heading explanations and legends sit behind an (i) popover; status messages and empty states stay visible.
     6. Overview (done): each section exposes its checks, and the Overview lists them all for the current theme, in both modes, each linking to its item.
        - **Done 2026-12-15.** `overview-checks.ts` `collectChecks` gathers every section's items for the top bar's theme with the same statuses as their lists (the checks moved into the section modules: `pairCheck` in semantic.ts, `textCheck` in typography.ts, `sizeCheck` in space.ts), and the build's problems that fit no item (`problemsForTheme` keeps the default's and that theme's own, as item paths). The Overview shows totals, one card per section (worst first, each row linking to its item) and "Other problems". The old bottom panel (StudioDiagnostics) is deleted. Step 3b is complete.

     Then Breakpoints and Base (in Foundations), built in the new pattern.
     - **Done 2026-12-15.** Foundations (`foundations/`): prefix, root font size, grid and grid check, each with its problems; the preview shows every text style and size at the browser's default, large and very large text settings (WCAG 1.4.4; a root font size other than 16 explains the `html { font-size: n% }` it needs), every grid-checked value on or off the grid and how many would be off on other grids, and the variables the prefix makes. Breakpoints (`breakpoints/`): list + detail like Sizes (the build's defaults are shown until tokens.json has its own; the first edit writes them out; `renamePx`/`removePx`/`freePxName` in space.ts serve both); the preview draws the layouts to scale with a 1280px screen marked at 100–400% zoom, a zoom table flagging the 320px reflow width (WCAG 1.4.10), and each layout's makeResponsive call and media query. Both are on the Overview. Next: theme editing.
       3c. **New built-ins, before theme editing (user's call, 2026-12-15).** Candidates: container queries, then focus ring, motion (reduced-motion aware), radius, layers (z-index); shadows later. Done: container queries, radius, layers, motion, focus ring. Next: theme editing (step 4). Only what nearly every project needs and Studio can check; the rest belongs in `custom`.

   - **Container queries: done 2026-12-15.** tokens.json `container { names, widths }` (own tokens, not breakpoints; named, so a query never lands on the nearest container by accident; not themed, since queries inline their widths like media queries). `makeContainer("card")` → `container: card / inline-size;`; `makeContainerQuery({ name, from?, to? })` → `@container card (min-width: 480px)`. Names and widths are typed through the variables `--p-container-name-<n>` and `--p-container-width-<w>`. Studio: a Containers section (names and widths lists; a resizable demo container running real @container queries, with 320px for 400% zoom; layouts to scale; the call and query for each layout), on the Overview.
   - **Radius: done 2026-12-15.** tokens.json top-level `radius { <name>: px }` (moved out of `custom`; themeable). `makeRadius("md")` → `var(--p-radius-md)`. Studio: a Radius section (list + detail; suggested names sm/md/lg/xl/full, full = 9999) previewing each radius on buttons at each size, an input, a card and a focus outline.
   - **Layers: done 2026-12-15.** tokens.json `layer: [names, lowest first]`; z-index = position × 100. `makeLayer("modal")` → `var(--p-layer-modal)`. Studio: a Layers section (ordered list with Up/Down; a stacked preview with the top layer drawn above; checks for known orderings, e.g. popover/toast/tooltip above modal, dropdown above sticky; notes on 2.4.11 focus not obscured, the top layer and stacking contexts), on the Overview. The test fixture's custom `makeFocusRing`/`makeElevation`/`makeLayout` remain custom.
   - **Motion: done 2026-12-15.** tokens.json `motion { duration: { <name>: ms }, easing: { <name>: timing function } }` (themeable; easings validated: keyword, cubic-bezier with x in 0–1, linear(), steps()). `makeDuration("base")`, `makeEasing("enter")` → vars; `makeTransition(["opacity", "transform"], "base", "standard")` → the whole `transition` value. User's calls: reduced motion drops EVERY duration (fades too, no move/fade split) to 0.01ms (not 0: transitionend) in a `@media (prefers-reduced-motion: reduce) { :root, [data-theme] {…} }` block appended to root.css and each theme file; themeable; makeTransition included. Studio: a Motion section (durations + easings lists, easing presets; preview plays every duration × easing, draws each curve, a menu that opens with `enter` and closes with `exit`, a reduced-motion toggle plus the OS setting; checks: duration order by common names, over 700ms sluggish; notes on 2.3.3, 2.2.2, vestibular). Studio's IconCorner/IconLayers/IconMotion are hand-drawn placeholders; the user's icons come from Hugeicons (lifetime license) and should replace them.
   - **Focus ring: done 2026-12-15.** tokens.json `focusRing { color, width = 2, offset = 2 }` (optional, themeable); `color` names a semantic role (follows light/dark) or a palette color. `makeFocusRing()` → `outline: var(width) solid var(color); outline-offset: var(offset);` (an outline: follows border-radius, survives forced colors); `makeFocusRing({ inset: true })` draws inside, for clipped containers. Build check: real color (error); 3:1 against every surface role in each mode (WCAG 1.4.11, warning); under 2px (2.4.13, warning). Surfaces = semantic roles something else is drawn `on`. The fixture's custom makeFocusRing is gone; the custom-util example name is now `dropShadow`. Studio: a Focus section (color/width/offset; preview paints the ring on every surface in each mode with buttons at each size, an input, a link and an inset row, plus real controls to tab through).
   - **Package exports reshaped 2026-12-16 (user's call).** `@keylinejs/core` is the one public API (`defineUtil` + types, `Make*` types, `createMake*` runtime factories the generated files call); `@keylinejs/core/node` is the build for the CLI and Studio's server; `@keylinejs/core/studio` (the old `/client` + `/color`, trimmed to what Studio uses) is Studio's browser side; `/schema` unchanged; `/runtime`, `/client`, `/color` and the `browser` condition are gone. Each built-in stays in one file with two halves: the runtime `createMake<Name>` (what generated files call; no zod, no chroma) and its build-time definition, a plain object typed `UtilDefinition<CSSVars, Make<Name>>` (user rejected a separate create.ts, then `@__PURE__` on `defineUtil(...)` calls: a plain object needs no annotation). With core's `sideEffects: false`, bundlers drop the unused object and what only it imports. Core's test script bundles apps with esbuild and fails over 3 KB for `makeSpace` alone or if zod, chroma, the schema or the color build code reach the output. An app using only `makeSpace` went from 396 KB (zod and chroma via the whole `builtIns` object) to 2.4 KB, then to 0.5 KB once `config.ts` went (2026-12-16): `toUtil` gets `{ prefix, cssVar, data? }`, no `config`; makeRem/makeFocusRing read their own vars, makeTransition's runtime name check was dropped (its types check names), makeContainerQuery has `toData` (container names + px widths). The size test also fails if tokens.json keys show up in a makeSpace-only bundle.
4. Theme editing (planned 2026-12-15).
   - **The problem.** The top bar's theme and mode only change what the previews show; every edit still goes to the top-level (default, light) values. Picking "glass" and changing `danger` changes it for every theme.
   - **Where an edit goes** follows the top bar:

     | Theme   | Mode  | Palette and vibe edits go to | Every other section's edits go to |
     | ------- | ----- | ---------------------------- | --------------------------------- |
     | default | light | `color`                      | the top level (as now)            |
     | default | dark  | `dark.color`                 | the top level                     |
     | glass   | light | `themes.glass.color`         | `themes.glass.<section>`          |
     | glass   | dark  | `themes.glass.dark.color`    | `themes.glass.<section>`          |

     Dark mode is colors only, so outside the palette the mode doesn't change where an edit goes, and the note says so. Roles already have a light and a dark side, so they edit both in either mode. `prefix` can't be themed, so it's read-only under a theme.

   - **Inherited or overridden, per field.** Under a theme or dark mode, each field shows its effective value (what the build merges) and whether it's inherited ("from default") or set here, with Reset to drop the override. Overrides are written at the field's own key (`themes.glass.color.palette.primary.hue`), following the build's merge rules (objects merge; `hue`/`hex` and `steps`/`values` replace each other; arrays replace). Resetting the last key in an object removes the emptied objects too, so tokens.json stays tidy.
   - **Same tokens in every theme.** A theme must make the same tokens as the default, so under a theme Add, Rename and Remove are off, with a note to make those changes in the default. List rows mark items the theme overrides.
   - **Managing themes.** The theme switch gains New theme…, Rename and Delete (deleting asks first). A new theme starts empty: everything inherited.
   - **Problems.** A theme's own problems (`themes.glass.…`) show at their fields when that theme is picked, via the same path mapping the Overview uses.
   - **Steps, with a check-in after each:**
     1. The edit target: one module that, for a theme and mode, gives each field's effective value, whether it's overridden, and set and reset (pure, tested), and a hook the forms use instead of writing to the draft directly.
     2. The top bar and notes: what's being edited ("Editing glass · dark: colors"), New/Rename/Delete theme, and the old previewing note replaced.
     3. Move the forms onto it one section at a time, Palette first (the one place dark mode matters), then Roles, Type, Space, Sizes, Breakpoints and Foundations.
   - **Step 1 done 2026-12-16** (d0dca0b): `editor/edit-target.ts` + `useEditTarget`.
   - **Step 2 done 2026-12-16:** `ThemeSwitch` (New theme… / Rename / Delete with a count of what it sets; `editor/themes.ts`, tested), an "Editing glass · dark: colors" label, the file path shortened to its last three parts. `EditingNote` says where a section's edits go; sections not yet moved keep `PreviewingNote`, reworded to say they don't follow the top bar yet. Field and form problems now go through `problemsForTheme`, so a theme's own problems show at their fields.
   - **Step 3, Palette done 2026-12-16:** reads effective values and writes through `useEditTarget`; under a theme or dark mode, Add/Rename/Remove, variant kind/count/names are off with `structureNote`, while hue/hex, vibe and each exact variant's hex stay editable, each with `FieldOverride` ("from default" or Reset). Rows say "set here". Switching source under a theme sets only `hue`/`hex` in that layer (hue is off when the color has exact-hex variants)..
   - **Step 3 done 2026-12-16 for every section** (user: "just keep it going"). A `useSection(path)` hook gives each form `{ edit, why, locked, problems, setHere }`. Values (radius, sizes, text styles, typeface and fallback, durations and easings, focus ring color/width/offset, root font size, grid and grid check, breakpoint widths, role light/dark/on) are set per theme with `FieldOverride`; structure (add/rename/remove, font weights, which are makeFontWeight's tokens) is the default's. Under a theme, Space is read-only (its tokens are named by their values), and Containers, Layers and the prefix are read-only (not themeable), inside a disabled `fieldset.plain` with a note. A role's On can point elsewhere under a theme but not be cleared when the default sets one. `PreviewingNote` is gone. Known: disabled ItemList Add buttons look nearly enabled (ButtonRegular's disabled style).
5. A live sample app as a preview. Open question, decided after step 3: how it knows which token is the surface, the text, the button (conventional semantic role names, or a mapping set in Studio).

### Cleanup along the way

- ~~Retire the old template API (`defineTemplate`, `_generated/makeUtils.ts`), `keyline-core/TEMPLATE_REFACTOR_SESSION.md`, `keyline-core/REFACTOR.md` and `createTokenUtils`.~~ Done in Phase 4; the old schema (`@keylinejs/core/schemas`) went in Phase 5, step 1.
- Fix package metadata: the license mismatch, repository URLs, author emails, and the broken README link.

## Definition of done (v1)

`@documints/tokens` builds with the plain `keyline build`. It has no custom scripts, `tsc`/`cp` workarounds or restated generics, and its utils are written with `defineUtil`.

**Met 2026-12-15:** its whole build is `keyline build --dist dist`.

## Out of scope for now

Components (`keyline components add`), hosted SaaS and database unification, Figma sync, tree-shaking.
