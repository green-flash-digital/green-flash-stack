---
title: Reference/The Build
---

# The Build

`keyline build` (along with every rebuild in `keyline dev` and every save in Studio) runs these
steps, and it doesn't write anything unless all of them succeed:

1. **Load** - read and validate `tokens.json`, then bundle `utils/*.ts`.
2. **Compile** - run every util's `toVars` against `tokens.json` once per theme and color mode,
   check that every theme makes the same tokens, run the checks below and produce the files.
3. **Report** - print warnings and errors. Stop on an error.
4. **Write** - format the files, then replace `_generated/` in one go.
5. **Dist** (only with `--dist <dir>`): compile `_generated/` and `utils/` to JavaScript and type
   declarations in `<dir>`, and copy the CSS. A type error fails the build and keeps the previous
   `<dir>`.

Errors stop the build. Warnings are printed and the build carries on.

## What it writes

| File                            | What's in it                                                            |
| ------------------------------- | ----------------------------------------------------------------------- |
| `_generated/index.ts`           | Every util, `themes` and `Theme`: import from here                      |
| `_generated/make<Name>.ts`      | One util, with its values written in                                    |
| `_generated/tokens.ts`          | Every util's token names, as types (`Token<"color">`)                   |
| `_generated/root.css`           | Every token as a CSS variable, every theme                              |
| `_generated/themes/<name>.css`  | One theme's complete values on `:root`, when `tokens.json` has themes   |
| `_generated/tokens.schema.json` | The JSON Schema for this `tokens.json`: your fonts and weights included |
| `.keyline/.gitignore`           | `_generated/` and the build's temporary files                           |

See [Project Structure](/guides/introduction/project-structure) for what to commit.

## Every check

Every problem names exactly where it is in `tokens.json`, like `semantic.text` or
`themes.glass.semantic.text`. Checks run once per theme and per color mode, and a problem the
default already has isn't repeated for each theme.

### The file

| Check                   | Level   | When                                                                                                                              |
| ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `tokens-unreadable`     | error   | `tokens.json` can't be read or isn't valid JSON                                                                                   |
| `tokens-invalid`        | error   | A value doesn't fit the schema: a wrong type, a name that isn't kebab-case, a text style using a font weight that isn't loaded, … |
| `tokens-schema-ref`     | warning | `$schema` is missing, or isn't `./_generated/tokens.schema.json`, so your editor can't validate the file                          |
| `tokens-schema-missing` | warning | The installed `@keylinejs/core` has no JSON Schema to write                                                                       |

### Design checks

| Check                      | Level                | When                                                                 |
| -------------------------- | -------------------- | -------------------------------------------------------------------- |
| `off-grid`                 | `base.gridCheck`     | A size, or an exact space value, isn't a multiple of `base.grid`     |
| `semantic-unknown-color`   | error                | A role names a color that isn't in the palette                       |
| `semantic-unknown-role`    | error                | A role's `on` names a role that doesn't exist                        |
| `semantic-contrast`        | `base.contrastCheck` | A role and its `on` are under 4.5:1 (WCAG AA), in light or dark mode |
| `focus-ring-unknown-color` | error                | `focusRing.color` isn't a semantic role or a palette color           |
| `focus-ring-contrast`      | `base.contrastCheck` | The ring is under 3:1 against a surface role (WCAG 1.4.11)           |
| `focus-ring-thin`          | warning              | The ring is thinner than 2px (WCAG 2.4.13)                           |

`off-grid` is an error by default. Set `base.gridCheck` to `"warn"` or `"off"` to change that.

The two contrast checks warn by default. Set `base.contrastCheck` to `"error"` to make low
contrast fail the build, or to `"off"` to skip them.

### Themes

| Check           | Level | When                                                             |
| --------------- | ----- | ---------------------------------------------------------------- |
| `theme-invalid` | error | A theme's values, merged over the default, don't fit the schema  |
| `theme-tokens`  | error | A theme adds or drops tokens: "Themes change values, not tokens" |

### Your utils

| Check               | Level   | When                                                                                     |
| ------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `utils-unbuildable` | error   | A file in `utils/` doesn't compile, or imports something that doesn't exist              |
| `util-invalid`      | error   | The file has no `export default defineUtil(…)`                                           |
| `util-name`         | error   | `name` doesn't match the file name, or isn't camelCase                                   |
| `util-reserved`     | error   | `name` is a built-in's                                                                   |
| `util-failed`       | error   | `toVars` or `toData` throws                                                              |
| `util-vars-invalid` | error   | `toVars` doesn't return an object, or returns a name that isn't kebab-case               |
| `util-check`        | error   | Your `check` throws                                                                      |
| your own            | yours   | Whatever your `check` returns: see [Advanced Utils](/guides/custom-utils/advanced-utils) |
| `custom-unused`     | warning | A `custom` entry has no util file                                                        |

### Publishing

| Check            | Level | When                                                           |
| ---------------- | ----- | -------------------------------------------------------------- |
| `dist-typecheck` | error | With `--dist`: the generated code or a util doesn't type-check |

[Keyline Studio](/guides/studio/checks) shows the same problems as you edit and adds advice
of its own that never fails the build.
