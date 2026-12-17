---
title: Reference/CLI
---

# CLI

The `keylinejs` package installs the `keyline` command.

```sh
npm install -D keylinejs
```

| Command                   | What it does                                                                      |
| ------------------------- | --------------------------------------------------------------------------------- |
| `keyline init`            | Creates `.keyline/tokens.json`, installs `@keylinejs/core`, then builds           |
| `keyline build`           | `tokens.json` and `utils/` → `_generated/`                                        |
| `keyline dev`             | Builds, then rebuilds on every change                                             |
| `keyline add util <name>` | Adds `utils/<name>.ts` and an empty `custom.<name>` in `tokens.json`, then builds |
| `keyline studio`          | Opens [Keyline Studio](/guides/studio/keyline-studio) to edit `tokens.json`       |

Every command except `init` uses the nearest `.keyline/`: in the current folder, or else the
closest parent folder that has one.

## `keyline init`

```sh
npx keylinejs init [--prefix <prefix>] [--skip-install]
```

| Option           | Alias | What it does                                                                      |
| ---------------- | ----- | --------------------------------------------------------------------------------- |
| `--prefix`       | `-p`  | The CSS variable prefix (`--<prefix>-color-primary`). Asked for if left out.      |
| `--skip-install` |       | Don't add `@keylinejs/core` to `package.json`; print the install command instead. |
| `--log-level`    | `-l`  | See [Log levels](#log-levels).                                                    |

`init` installs `@keylinejs/core` at the same version as the CLI, with the package manager your
project uses (from the lockfile). It never overwrites an existing `tokens.json`. See
[Getting Started](/guides/introduction/getting-started).

## `keyline build`

```sh
npx keyline build [--dist <dir>]
```

| Option        | Alias | What it does                                                                                                                                                                    |
| ------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dist`      |       | Also compile to JavaScript and types in `<dir>`, relative to the folder that holds `.keyline/`. See [Publishing a Tokens Package](/guides/sharing/publishing-a-tokens-package). |
| `--log-level` | `-l`  | See [Log levels](#log-levels).                                                                                                                                                  |

`build` exits with code 1 and writes nothing when there's an error, so it's safe in CI and in a
`prebuild` script. Warnings are printed, but don't fail it. See [The Build](/reference/the-build).

Run with no `.keyline/` anywhere above it, `build` starts a new project, as `init` would.

## `keyline dev`

```sh
npx keyline dev [--dist <dir>]
```

Builds, then watches `tokens.json`, `utils/` and every local file your utils import, and
rebuilds on a change. A build that fails keeps the last good `_generated/`, so your app keeps
working while you fix it. Takes the same options as `build`.

## `keyline add util <name>`

```sh
npx keyline add util border
```

Creates `.keyline/utils/border.ts` and an empty `custom.border` in `tokens.json`, then builds.
The name can be kebab-case or camelCase: `drop-shadow` makes `utils/dropShadow.ts` and
`makeDropShadow`. It refuses a built-in's name, and won't overwrite a util file or `custom`
entry that already exists. See [Writing a Util](/guides/custom-utils/writing-a-util).

## `keyline studio`

```sh
npx keyline studio [--port <port>]
```

| Option   | Alias | Default | What it does                    |
| -------- | ----- | ------- | ------------------------------- |
| `--port` | `-p`  | `5700`  | The port Studio runs on locally |

Saving in Studio writes `tokens.json` and runs the build.

## Log levels

`--log-level` (or the `KEYLINE_LOG_LEVEL` environment variable, which wins) sets how much is
printed. The default, `info`, shows each build step; `warn` shows only warnings and errors.

All commands take `--help` (`-h`).
