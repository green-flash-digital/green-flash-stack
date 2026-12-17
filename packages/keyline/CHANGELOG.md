# keyline

## 0.4.2

### Patch Changes

- 072096c: License `keylinejs` under MIT, matching `@keylinejs/core` and the README.
- Updated dependencies [072096c]
- Updated dependencies [072096c]
- Updated dependencies [072096c]
- Updated dependencies [072096c]
- Updated dependencies [072096c]
  - @keylinejs/core@1.1.0
  - @keylinejs/studio@0.5.0

## 0.4.1

### Patch Changes

- 7284e43: Published from GitHub Actions with npm trusted publishing (OIDC), so every version carries provenance. `repository` now points at this repo and the package's folder.
- Updated dependencies [7284e43]
  - fizmoo@0.1.6
  - @keylinejs/core@1.0.1
  - @keylinejs/studio@0.4.1

## 0.4.0

### Minor Changes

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

### Patch Changes

- c04adb1: Generated CLI entry files (`bin/index.js`) start with `#!/usr/bin/env node`. Without it, npm's bin link ran the file as a shell script, so `npx <cli>` failed outside yarn.

  `fizmoo` and `keyline` now list the files they publish, so their tarballs include the whole generated `bin/` (manifest and commands), not only `bin/index.js`.

- Updated dependencies [c04adb1]
- Updated dependencies [c04adb1]
  - fizmoo@0.1.5
  - @keylinejs/core@1.0.0
  - @keylinejs/studio@0.4.0
