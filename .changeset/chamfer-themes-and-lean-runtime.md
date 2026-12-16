---
"@chamfer-css/core": major
"chamfer": minor
"@chamfer-css/studio": minor
"@chamfer-css/studio-tokens": patch
"@documints/tokens": patch
---

**`@chamfer-css/core`: one public entry, and a runtime that ships only what an app uses.**

Breaking:

- `@chamfer-css/core` is the only public entry: `defineUtil` and its types, the `Make*` types, and the `createMake*` functions generated files call. `@chamfer-css/core/runtime`, `/client` and `/color` are gone; `/node` (the build) and `/studio` are for the CLI and Studio only.
- `toUtil(vars, helpers)` no longer gets `config`. Helpers are `{ prefix, cssVar }`, plus `data` when the definition has `toData`. A util that read tokens.json at runtime returns what it needs from `toData(config)` instead (plain JSON, typed into `data`).
- `_generated/config.ts` is no longer written; tokens.json never reaches an app.
- `MakeRem`, `MakePx`, `MakeReset`, `MakeFocusRing` and `MakeVisuallyHidden` take no type argument.
- `makeTransition` no longer checks duration and easing names at runtime; their types do.

Added:

- `toData` on util definitions, and the `CreateMake<Make, Vars, Data>` and `UtilData` types.
- Built-ins `makeDuration`, `makeEasing`, `makeTransition` (tokens.json `motion`; every duration drops to 0.01ms under `prefers-reduced-motion`) and `makeFocusRing` (tokens.json `focusRing`, checked for 3:1 contrast on every surface and a 2px minimum).

An app using only `makeSpace` now bundles about 0.5 KB.

**`chamfer`**: builds with the new core (no `config.ts`; generated utils carry their own values).

**`@chamfer-css/studio`**: themes are edited, not just previewed. The top bar picks where edits go ("Editing glass · dark: colors"), and creates, renames and deletes themes. Each field shows whether it's inherited or set in the theme, with Reset; adding, renaming and removing stay in the default. Adds Radius, Layers, Motion and Focus sections.

**`@chamfer-css/studio-tokens`, `@documints/tokens`**: rebuilt with the new core.
