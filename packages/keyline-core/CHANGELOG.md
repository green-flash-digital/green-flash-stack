# @buttery/core

## 1.1.0

### Minor Changes

- 072096c: Adds `base.contrastCheck` (`"error"`, `"warn"` or `"off"`, default `"warn"`), so low contrast can fail the build. It sets the level of both contrast checks: `semantic-contrast` (a role under 4.5:1 on what it's drawn on) and `focus-ring-contrast` (the ring under 3:1 on a surface). Studio's Foundations page has a matching Contrast setting.

### Patch Changes

- 072096c: `makeReset("input")` no longer drops its range-slider rule (a stray comma made browsers discard it), and `makeText` now ends with `;` like the other declaration utils.

## 1.0.1

### Patch Changes

- 7284e43: Published from GitHub Actions with npm trusted publishing (OIDC), so every version carries provenance. `repository` now points at this repo and the package's folder.
- Updated dependencies [7284e43]
  - @green-flash/ts-utils@0.2.3

## 1.0.0

### Major Changes

- c04adb1: **`@keylinejs/core`: one public entry, and a runtime that ships only what an app uses.**

  The supporting packages now live under the `@keylinejs` scope: `@keylinejs/core` and `@keylinejs/studio`. The CLI stays `keyline`.

  Breaking:

  - `@keylinejs/core` is the only public entry: `defineUtil` and its types, the `Make*` types, and the `createMake*` functions generated files call. `@keylinejs/core/runtime`, `/client` and `/color` are gone; `/node` (the build) and `/studio` are for the CLI and Studio only.
  - `toUtil(vars, helpers)` no longer gets `config`. Helpers are `{ prefix, cssVar }`, plus `data` when the definition has `toData`. A util that read tokens.json at runtime returns what it needs from `toData(config)` instead (plain JSON, typed into `data`).
  - `_generated/config.ts` is no longer written; tokens.json never reaches an app.
  - `MakeRem`, `MakePx`, `MakeReset`, `MakeFocusRing` and `MakeVisuallyHidden` take no type argument.
  - `makeTransition` no longer checks duration and easing names at runtime; their types do.

  Added:

  - `toData` on util definitions, and the `CreateMake<Make, Vars, Data>` and `UtilData` types.
  - Built-ins `makeDuration`, `makeEasing`, `makeTransition` (tokens.json `motion`; every duration drops to 0.01ms under `prefers-reduced-motion`) and `makeFocusRing` (tokens.json `focusRing`, checked for 3:1 contrast on every surface and a 2px minimum).

  An app using only `makeSpace` now bundles about 0.5 KB.

  **`keyline`**: builds with the new core (no `config.ts`; generated utils carry their own values). `keyline init` adds `@keylinejs/core` to your dependencies with your package manager (`--skip-install` prints the command instead). `keyline build` shows each step as it runs, then the utils, tokens, themes and CSS size it produced.

  **`@keylinejs/studio`**: themes are edited, not just previewed. The top bar picks where edits go ("Editing glass · dark: colors"), and creates, renames and deletes themes. Each field shows whether it's inherited or set in the theme, with Reset; adding, renaming and removing stay in the default. Adds Radius, Layers, Motion and Focus sections.

  **`@documints/tokens`**: rebuilt with the new core.

## 0.3.6

### Patch Changes

- ce972e7: Fixes issue where the font family name was being replaced with the token name in the generated CSS

## 0.3.5

### Patch Changes

- b770433: Fixes known issue where CSS custom properties cannot be used with media queries

## 0.3.4

### Patch Changes

- 4a50d65: Adds required dependencies to support yarn pnp

## 0.3.3

### Patch Changes

- cefc1f2: Upgrades dependencies

## 0.3.2

### Patch Changes

- 2165fb3: Upgrades dependencies

## 0.3.1

### Patch Changes

- b79f6d7: Adds required dependencies to transiple tokens library at runtime

## 0.3.0

### Minor Changes

- 25636c2: Adds option to be able to package the \_generated folder into a library for distribution

## 0.2.6

### Patch Changes

- a49dfb7: Re-enables sticky scrolling in studio

## 0.2.5

### Patch Changes

- 6b49d5f: Adds StudioServer to studio ouput files

## 0.2.4

### Patch Changes

- 3c43de6: Adds `fizmoo` as production dependency to resolve runtime

## 0.2.3

### Patch Changes

- 20501e9: Adds public publish configuration to all packages

## 0.2.2

### Patch Changes

- e46ee96: Bug fixes

## 0.2.1

### Patch Changes

- ba7f3cc: Refactors the entire repository to break out out of the original buttery tools. This PR consolidates all of the disparate functions into a singular `ButteryTokens` class that is then used to expose an API to create and develop tokens. In addition, this API is used in a CLI created with `fizmoo`.
