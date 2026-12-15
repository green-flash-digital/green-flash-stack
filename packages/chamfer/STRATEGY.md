# Chamfer strategy

_Last updated: 2026-12-15. This document replaces earlier planning notes. The components plan in [PLAN.md](./PLAN.md) is **tabled** until core and the theme API are final._

## What chamfer is

> A fully type-safe set of utilities that bridges the declarative nature of design tokens with the fluid nature of software development.

You change a token once, semantically, and it updates everywhere. The type system catches every place a change would break something, so there are no silent visual regressions.

Chamfer formalizes a typed-utility pattern that has been used in production products for about five years. It's built first for my own projects, but it should be centralized and formal enough that every project uses it the same way. The goal is to describe a themeable UI once, declaratively, and move on.

## Principles

1. **The types do the work.** A util only accepts token names that exist. Renaming or removing a token causes a type error at every place it's used. Types come straight from the token data; nobody writes a generic to describe their own tokens.
2. **Two tiers of utils.**
   - **Atomic** utils return a CSS custom property: `makeColor("primary-100")` returns `var(--p-color-primary-100)`. Examples: `makeColor`, `makeSpace`, `makeRadius`.
   - **Composed** utils hide the parts of CSS that are tedious to write but well understood: media and container queries, shadows, bevels, focus rings. They're built from token values and atomic utils. Examples: `makeResponsive`, `makeFocusRing`, `makeShadow`, `makeBevel`.
3. **Simple and light.** One concept to learn (`createTheme(tokens).use(…)`), utils are pure functions, and the library stays small. Simplicity wins over bundle-size tricks: tree-shaking isn't a goal, because the library is tiny.
4. **Values are data; utils are code.** Token values live in `tokens.json`, which Studio edits. Utils live in the project's `theme.ts`. Neither crosses into the other: Studio never writes TypeScript, and code never hard-codes values that a designer should own.
5. **Generated output is transparent and local.** It lives in the project's own `.chamfer/_generated/`, is readable, and is git-ignored. It's data only: the resolved token values and `root.css`. No generated types or functions.
6. **The tokens package is the unit you share.** A project's utils, CSS variables and shareable utils reach other apps by publishing a tokens package, as `@documints/tokens` does.
7. **The config defines the tokens; themes only supply values.**
   - Every theme must give a value to every token, so a util call that type-checks is valid under every theme.
   - A new token, such as `bright-green`, is added to the config, and then every theme has to define it.
8. **One design system per theme object.** Each `createTheme` is typed by its own tokens only. Two design systems can coexist in one app (for example documints chrome around a project's previews) without their token names colliding. There's no global registry.

## The theme API

Everything a project writes is in `.chamfer/theme.ts`:

```ts
import { createTheme } from "@chamfer-css/core/theme"; // no Node deps: safe in apps, workers, SSR
import tokens from "./_generated/tokens.js"; // tokens.json, resolved by the build
import { focusRing } from "@documints/tokens/utils";

export const theme = createTheme(tokens) // built-ins: makeColor, makeSpace, makeResponsive, makeCustom
  // a util for a scale whose values live in tokens.json `scales`
  .use({ utils: ({ vars }) => ({ makeRadius: vars.radius }) })
  // a util that adds tokens of its own
  .use({
    tokens: { elevation: { low: "0 1px 2px …", high: "0 8px 24px …" } },
    utils: ({ vars }) => ({ makeElevation: vars.elevation })
  })
  // a shareable util, typed by this theme's tokens
  .use(focusRing());

export const { makeColor, makeSpace, makeRadius, makeElevation, makeFocusRing } = theme.utils;
```

- **One concept: `.use({ tokens?, utils? })`.** `tokens` adds namespaces; `utils` is a pure function of `{ tokens, vars }` that returns utils. Each `.use` sees every token added before it, plus its own. `vars.radius("sm")` returns `var(--p-radius-sm)`.
- **Values Studio can edit (`scales`).** Named scales in `tokens.json` (`"scales": { "radius": { "sm": "4px" } }`) become namespaces like any other. The util that uses them lives in `theme.ts`.
- **Tokens added in code are defaults.** If `tokens.json` defines the same namespace, the `tokens.json` values win. A shareable util can ship sensible defaults that a project overrides in Studio.
- **Shareable utils** are generic functions that state which namespaces they need (`focusRing<T extends { color; radius }>()`). The using theme's token names flow into them, so they're fully typed without any registry.
- **Built-ins are written exactly like shareable utils** and applied by `createTheme`. There's one mechanism, not a built-in path alongside a custom one.
- **Explicit by construction.** A util exists because `theme.ts` calls `.use` with it; there's no folder auto-discovery.
- **Errors:** two utils with the same name is an error.
- **Composed utils return CSS strings** for use in Linaria templates. _Open question: do we also need style objects?_

**Why the build resolves tokens.json into `tokens.ts`:** a JSON import keeps key names but widens values (`space.variants: 10` becomes `number`). Derived names, such as `makeSpace(4 | 8 | … | 40)` and `primary-50 … primary-900`, can't be typed from JSON directly. The build writes every final value into `_generated/tokens.ts` as `as const`. That gives exact types, down to values (`theme.tokens.radius.sm` is `"4px"`), and color generation (chroma) never runs in an app.

The API lives in `chamfer-core/src/theme/` (built-ins in `src/theme/built-ins/`); the build in `src/build/`. The test project `src/__tests__/theme/` exercises all of it.

## Theming

**One config, many themes.** A config defines the complete set of tokens, for example a color palette that includes `bright-green` and `super-warning`. Any number of named themes are built from that exact config, for example `acme-bright` and `acme-glass`.

- **Themes must be complete.** Each theme supplies a value for **every** token in the config. A theme can't add tokens, can't remove tokens, and can't leave a value out. A missing value is a build error (and, where possible, a type error).
- **Themes are value sets in `tokens.json`,** so Studio edits them and they fit the theme API unchanged: utils return `var()` references, and only the values behind them change.
- **Switching happens at runtime,** between the themes of one config, using scoped CSS: `[data-theme="acme-glass"] { … }` in one stylesheet.
- **Single-theme output:** a build can also emit just one theme's CSS, for a single-client deployment.
- **A different set of tokens means a different config,** and that's a different tokens package. Two packages coexist through principle 8.

**Light and dark modes**

- Light is each theme's base. Dark is optional.
- If a theme defines dark values, dark **inherits every light value unless it overrides that value**.
- `makeLightDark(light, dark)` is the built-in util for choosing values per mode, mirroring CSS `light-dark()`.

**Open questions (to settle in Phase 3)**

- Are the config's own values the default theme, or is every theme declared separately?
- How dark overrides are emitted: per-theme `light-dark()` values, or a scoped `[data-mode="dark"]` block.
- How code-added tokens (`.use({ tokens })`) take part in themes. One answer: they're defaults, and any theme that needs different values sets them in `tokens.json` `scales`.

## Studio

- Studio is a **local editor** for the token data (`tokens.json`: built-in sections, `scales`, and each theme's values), launched with `chamfer studio`.
- Studio never writes TypeScript. The old `wrapConfig` / `defineTokensConfig` output goes away.
- After saving, Studio runs the build (or `chamfer dev` does), so the app's types update.
- **Live previews without the CLI:** `resolveTokens` → `createTheme` → `toCss` are pure, so Studio can run them in the browser.
- Hosted SaaS stays an open option but isn't being built.
  - The idea of one SQLite schema used locally and on Cloudflare D1 is noted, not planned.
  - The existing hosted code is frozen as it is.
- Pricing thoughts live in `packages/chamfer-studio/BUSINESS-PLAN.md`.

### SaaS stance

Don't build toward SaaS now; keep the door open with choices that cost almost nothing.

- **Why not now:** chamfer's value (typed utils, theme rules) is local and free. A hosted product could only sell what needs a server: collaboration, syncing, publishing. Most ideas in the business plan target in-house design-system teams, which is a different and crowded market.
- **The one idea that fits:** a hosted editor where a client adjusts _their own_ theme's values, with a live preview and your approval, then publishes. Value-only, always-complete themes make this safe to hand to a non-developer.
- **Cheap choices that keep the door open:**
  1. **A pure build core:** compile returns files and diagnostics, with no disk access. The CLI, tests and Studio all use it.
  2. **Values stay as data** (`tokens.json`), separate from util code (`theme.ts`). Anything hosted would edit values only; code stays in git and never runs on a server.
  3. **Studio storage goes through a small interface,** with only the local-file version implemented.
- **When to revisit:** chamfer is in three or more real projects, _and_ non-developers (clients, designers) keep needing to change theme values without going through you.

## The build pipeline

Four steps. **Nothing is written unless every step succeeds.**

1. **Load.** Read and validate `tokens.json` (schema errors become diagnostics). Bundle `theme.ts` once, serving its `_generated/tokens.js` import **from memory** so the theme can run against tokens that aren't on disk yet.
2. **Compile** (pure, except running the theme). Check `scales`; resolve `tokens.json` into final values (color variants, space steps, breakpoints, custom, scales); run the theme against them; produce `_generated/tokens.ts`, `_generated/root.css` and `.gitignore`. Returns `{ files, diagnostics, ok }`.
3. **Report.** Print diagnostics; stop on errors.
4. **Write.** Format, then write every file together. Exit non-zero on failure.

**Dev:** rebuild when `tokens.json`, `theme.ts`, or any file `theme.ts` imports changes (load returns the input list).

**Diagnostics today:** unreadable or invalid `tokens.json`, invalid or reserved `scales`, a `theme.ts` that doesn't build, a util that throws, and duplicate util names.

## Phases

Each phase ends with a check-in.

### Phase 1: a build pipeline you can trust (done)

- The build is split into load → compile → report → write, with a pure compile.
- Validate everything before writing anything; write in one go; exit non-zero on failure.
- `dev` watches every input file.
- Fixed `@chamfer-css/core` package metadata (browser entry, `sideEffects`).
- Prettier replaced by the oxfmt API.

### Phase 2: the theme API (done)

- `createTheme(tokens).use(…)` in `src/theme/`, exported as `@chamfer-css/core/theme` (no Node dependencies).
- The four-step build in `src/build/`; `chamfer build` and `chamfer dev` use it for any `.chamfer/` with a `theme.ts`. Projects without one still use the legacy build (`src/build-legacy/`) until they migrate.
- `scales` in the token schema. The build also writes `_generated/tokens.schema.json`, and `tokens.json` points `$schema` at it, so editors validate tokens.json offline with the installed version's schema.
- Each built-in is one file (`src/theme/built-ins/make*.ts`) that owns its tokens from tokens.json, its checks, and its util; the build loops over them.
- All 14 built-ins ported as shareable utils: makeColor, makeSemanticColor, makeLightDark, makeSpace, makeSize, makeResponsive, makeFontFamily, makeFontWeight, makeFontVariant, makeCustom, makeRem, makePx, makeReset, makeVisuallyHidden.
- CSS parity verified against both existing packages: documints-tokens matches all 89 variables; chamfer-studio-tokens matches all but its own custom `makeBorder` template (a `scales` entry once migrated).
- Semantic contrast is checked where it matters: a role with `on` (text on a surface) must keep 4.5:1 against it in light and in dark mode. The old light-vs-dark comparison is gone.
- The core and CLI READMEs describe the theme API.
- `chamfer init` creates `tokens.json` + `theme.ts` and builds; `chamfer add util <name>` adds an empty `scales.<name>` and `make<Name>` to `theme.ts`. `chamfer add template` is gone.

### Phase 3: theming

- Named themes from one config, each required to define every token.
- Optional dark mode per theme, inheriting light values unless overridden.
- Runtime-scoped CSS (`[data-theme=…]`), plus single-theme output.

### Phase 4: adopt in documints-tokens

- Migrate it with no workarounds; its custom templates become utils in `theme.ts` (or shareable utils it exports).
- Then migrate `chamfer-studio-tokens` and delete its custom build script.

### Phase 5: Studio alignment

- Studio edits the token data, `scales` and theme values in the new layout, runs the build on save, and previews with the pure core.

### Cleanup along the way

- Retire the old template API (`defineTemplate`, `_generated/makeUtils.ts`), `chamfer-core/TEMPLATE_REFACTOR_SESSION.md`, `chamfer-core/REFACTOR.md` and `createTokenUtils`.
- Fix package metadata: the license mismatch, repository URLs, author emails, and the broken README link.

## Definition of done (v1)

`@documints/tokens` builds with the plain `chamfer build`. It has no custom scripts, `tsc`/`cp` workarounds or restated generics, and its utils are written with the theme API.

## Out of scope for now

Components (`chamfer components add`), hosted SaaS and database unification, Figma sync, tree-shaking.
