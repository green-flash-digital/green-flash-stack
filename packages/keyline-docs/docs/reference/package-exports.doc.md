---
title: Reference/Package Exports
---

# Package Exports

keyline is two packages:

| Package           | Install as      | What it is                                                      |
| ----------------- | --------------- | --------------------------------------------------------------- |
| `keylinejs`       | `devDependency` | The `keyline` CLI and Keyline Studio                            |
| `@keylinejs/core` | `dependency`    | What the generated utils, and your own utils, import at runtime |

`keyline init` adds `@keylinejs/core` for you at the same version as the CLI.

## `@keylinejs/core`

Apps and util files only ever import one thing: `@keylinejs/core`.

| Export                   | What's in it                                                                                                                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@keylinejs/core`        | `defineUtil` and its types, the `Make*` types, and the `createMake*` functions the generated files call. No Node, zod or chroma, and tree-shakable: an app that uses only `makeSpace` bundles about 0.5 KB, its values included. |
| `@keylinejs/core/schema` | The JSON Schema for `tokens.json`                                                                                                                                                                                                |

There are two more entry points, but they're for keyline's own tooling: `@keylinejs/core/node`
(the build, for the `keyline` CLI) and `@keylinejs/core/studio` (the browser-side build and
contrast checks, for Keyline Studio).

### Types for your utils

| Type                           | What it is                                                           |
| ------------------------------ | -------------------------------------------------------------------- |
| `Config`                       | `tokens.json`, validated with defaults filled in: what `toVars` gets |
| `CSSVars`                      | Token name → CSS value: what `toVars` returns                        |
| `CreateMake<Make, Vars, Data>` | A `toUtil` written on its own                                        |
| `UtilProblem`                  | What `check` returns: `{ level, message, path?, code? }`             |

See [Writing a Util](/guides/custom-utils/writing-a-util) and
[Advanced Utils](/guides/custom-utils/advanced-utils).

## Your generated code

What you import in an app doesn't come from either package. It's your own design system.

| Import                                    | What it is                             |
| ----------------------------------------- | -------------------------------------- |
| `./.keyline/_generated/index.js`          | Every util, `themes` and `Theme`       |
| `./.keyline/_generated/tokens.js`         | `Tokens` and `Token<"name">`, as types |
| `./.keyline/_generated/root.css`          | Every CSS variable, every theme        |
| `./.keyline/_generated/themes/<name>.css` | One theme's values on `:root`          |

From a [tokens package](/guides/sharing/publishing-a-tokens-package), the same files are under
`dist/_generated/`, behind whatever `exports` the package sets.
