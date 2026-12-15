# Chamfer strategy

_Last updated: 2026-12-15. This document replaces earlier planning notes. The components plan in [PLAN.md](./PLAN.md) is **tabled** until core and the template API are final._

## What chamfer is

> A fully type-safe set of utilities that bridges the declarative nature of design tokens with the fluid nature of software development.

You change a token once, semantically, and it updates everywhere. The type system catches every place a change would break something, so there are no silent visual regressions.

Chamfer formalizes a typed-utility pattern that has been used in production products for about five years. It's built first for my own projects, but it should be centralized and formal enough that every project uses it the same way. The goal is to describe a themeable UI once, declaratively, and move on.

## Principles

1. **The types do the work.** A helper only accepts token names that exist. Renaming or removing a token causes a type error at every place it's used.
2. **Two tiers of helpers.**
   - **Atomic** helpers return a CSS custom property: `makeColor("primary-100")` returns `var(--p-color-primary-100)`. Examples: `makeColor`, `makeSpace`, `makeSize`, `makeRadius`.
   - **Composed** helpers hide the parts of CSS that are tedious to write but well understood: media and container queries, shadows, bevels. They're built from token values and atomic helpers. Examples: `makeResponsive`, `makeContainer`, `makeShadow`, `makeBevel`.
3. **Extensible.** Custom templates can define named scales _and_ composed helpers. A scale should take a few lines. A composed helper gets full control without losing type safety.
4. **Generated output is transparent, local and tree-shakeable.**
   - It lives in the project's own `.chamfer/_generated/`, readable, and is git-ignored. It's rebuilt by `chamfer build`, not committed.
   - Each helper is its own standalone export. An app that imports `makeColor` doesn't also get `makeShadow`.
   - Generated code never imports `config.ts`, zod, or any other build-time code.
5. **The tokens package is the unit you share.** A project's helpers, CSS variables and custom templates reach other apps by publishing a tokens package, as `@documints/tokens` does. Template packages aren't a sharing mechanism.
6. **The config defines the tokens; themes only supply values.**
   - Every theme must give a value to every token, so a helper call that type-checks is valid under every theme.
   - A new token, such as `bright-green`, is added to the config, and then every theme has to define it.
7. **One design system per type scope.** A project's helpers are typed against its own tokens only. Two design systems can coexist in one app (for example documints chrome around a project's previews) without their token names colliding.

## Theming

**One config, many themes.** A config defines the complete set of tokens, for example a color palette that includes `bright-green` and `super-warning`. Any number of named themes are built from that exact config, for example `acme-bright` and `acme-glass`.

- **Themes must be complete.** Each theme supplies a value for **every** token in the config. A theme can't add tokens, can't remove tokens, and can't leave a value out. A missing value is a build error (and, where possible, a type error in the config).
- **Switching happens at runtime,** between the themes of one config, using scoped CSS: `[data-theme="acme-glass"] { … }` in one stylesheet.
- **Single-theme output:** a build can also emit just one theme's CSS, for a single-client deployment.
- **A different set of tokens means a different config,** and that's a different tokens package. Two packages coexist through principle 7.

**Light and dark modes**

- Light is each theme's base. Dark is optional.
- If a theme defines dark values, dark **inherits every light value unless it overrides that value**.
- `makeLightDark(light, dark)` is the built-in helper for choosing values per mode, mirroring CSS `light-dark()`. It already exists today, as a composed helper over `makeColor`.

**Open questions (to settle in Phase 3)**

- Are the config's own values the default theme, or is every theme declared separately?
- How dark overrides are emitted: per-theme `light-dark()` values, or a scoped `[data-mode="dark"]` block.

## Studio

- Studio is a **local editor** for the token data (`tokens.json` and each theme's values), launched with `chamfer studio`.
- Hosted SaaS stays an open option but isn't being built.
  - The idea of one SQLite schema used locally and on Cloudflare D1 is noted, not planned.
  - The existing hosted code is frozen as it is.
- Pricing thoughts live in `packages/chamfer-studio/BUSINESS-PLAN.md`.

### SaaS stance

Don't build toward SaaS now; keep the door open with choices that cost almost nothing.

- **Why not now:** chamfer's value (typed helpers, theme rules) is local and free. A hosted product could only sell what needs a server: collaboration, syncing, publishing. Most ideas in the business plan target in-house design-system teams, which is a different and crowded market.
- **The one idea that fits:** a hosted editor where a client adjusts _their own_ theme's values, with a live preview and your approval, then publishes. Value-only, always-complete themes make this safe to hand to a non-developer.
- **Cheap choices that keep the door open:**
  1. **A pure build core:** `compileTokens(definition)` returns files and diagnostics, with no disk access. The CLI, tests and Studio all use it.
  2. **Theme values stay as data** (JSON), separate from template code. Anything hosted would edit values only; templates stay in git and never run on a server.
  3. **Studio storage goes through a small interface,** with only the local-file version implemented.
- **When to revisit:** chamfer is in three or more real projects, _and_ non-developers (clients, designers) keep needing to change theme values without going through you.

## The build pipeline (target)

1. **Load.** Find `.chamfer/`. Use `config.ts` if present: its default export is `defineTokens({ tokens, templates, themes })` or plain tokens. Otherwise read `tokens.json`.
2. **Validate.** Check the token schema, and check that every theme supplies a value for every token (no additions, removals or gaps). Check that no two templates use the same token key or helper name. Fail before writing anything.
3. **Compute.** Run each template's build half once to produce its values.
4. **Derive.** Produce the CSS variables (base, modes, themes) and the typed helpers from those same values, so names can't drift.
5. **Emit.**
   - Per-category token constants.
   - One standalone export per helper, with key types derived from the generated constants.
   - `root.css`.
   - A barrel file.
6. **Write.** Write everything in one go; exit non-zero on failure.
7. **Watch (dev).** Rebuild when `config.ts`, `tokens.json`, or any template file they import changes.

## Template API v2: design constraints

- **No restated shapes.** Template authors never repeat their token shape as a generic constraint (today's `util<T extends { … }>` boilerplate).
- **The build half and runtime half are separate.** Color generation, config reading and other build-time code can never end up in an app bundle. The API enforces this rather than documenting it.
- **Composed helpers are typed against the project's real token names.**
  - **Leading approach:** a project-local template imports key types from the project's generated output (`import type { ColorToken } from "./_generated/types"`). This is scoped, so there are no collisions.
  - **Alternative:** a global type registry, the pattern React Router and TanStack use. It's simpler for authors, but only one design system can exist per TypeScript program.
- **Atomic helpers with extra arguments** (like `makeColor`'s `opacity`) are typed by inference, with no generics written by hand.
- **Composed helpers return CSS strings** for use in Linaria templates. _Open question: do we also need style objects?_

## Phases

Each phase ends with a check-in.

### Phase 1: a build pipeline you can trust

- Split the build into a pure `compileTokens(definition)` (no disk access; returns files and diagnostics) and a Node layer that loads, formats and writes.
- Load `config.ts` in the CLI (both export shapes).
- Validate everything before writing anything.
- Write all files in one go; exit non-zero on failure.
- `dev` watches every input file.
- Fix `@chamfer-css/core` package metadata: the missing `browser` entry file (`dist/client.js`) and the missing `sideEffects: false`.

### Phase 2: template API v2

- Prototype the type scoping (local import vs. registry) and the build/runtime split. Pick one.
- Implement the API for scales, atomic helpers with options, and composed helpers.
- Generate tree-shakeable output.
- Port the built-ins. `px`, `rem` and `reset` become plain helpers, not templates.
- **Proofs:** `makeRadius` (a scale) and `makeShadow` or `makeBevel` (composed).

### Phase 3: theming

- Named themes from one config, each required to define every token.
- Optional dark mode per theme, inheriting light values unless overridden.
- Runtime-scoped CSS (`[data-theme=…]`), plus single-theme output.

### Phase 4: adopt in documints-tokens

- Migrate it with no workarounds.
- Build documints and confirm unused helpers are absent from the bundle.
- Then migrate `chamfer-studio-tokens` and delete its custom build script.

### Phase 5: Studio alignment

- Studio edits the token data and theme overrides in the new layout.

### Cleanup along the way

- Retire `chamfer-core/TEMPLATE_REFACTOR_SESSION.md`, `chamfer-core/REFACTOR.md` and `createTokenUtils`.
- Fix package metadata: the license mismatch, repository URLs, author emails, and the broken README link.

## Definition of done (v1)

`@documints/tokens` builds with the plain `chamfer build`. It has no custom scripts, `tsc`/`cp` workarounds or restated generics. Its custom templates are written with the v2 API, and documints' production bundle contains only the helpers it uses.

## Out of scope for now

Components (`chamfer components add`), hosted SaaS and database unification, Figma sync.
