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

Every command except `init` uses the nearest `.keyline/`, which is either the one in the
current folder or the closest parent folder that has one.

## `keyline init`

```sh
npx keylinejs init [--prefix <prefix>] [--skip-install]
```

| Option           | Alias | What it does                                                                      |
| ---------------- | ----- | --------------------------------------------------------------------------------- |
| `--prefix`       | `-p`  | The CSS variable prefix (`--<prefix>-color-primary`). Asked for if left out.      |
| `--skip-install` |       | Don't add `@keylinejs/core` to `package.json`; print the install command instead. |
| `--log-level`    | `-l`  | See [Log levels](#log-levels).                                                    |

`init` installs `@keylinejs/core` at the same version as the CLI, using whatever package
manager your project uses (based on the lockfile). It never overwrites an existing
`tokens.json`. See
[Getting Started](/guides/introduction/getting-started).

## `keyline build`

```sh
npx keyline build [--dist <dir>]
```

| Option        | Alias | What it does                                                                                                                                                                    |
| ------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dist`      |       | Also compile to JavaScript and types in `<dir>`, relative to the folder that holds `.keyline/`. See [Publishing a Tokens Package](/guides/sharing/publishing-a-tokens-package). |
| `--log-level` | `-l`  | See [Log levels](#log-levels).                                                                                                                                                  |

When there's an error, `build` exits with code 1 and writes nothing, so it's safe to use in CI
and in a `prebuild` script. Warnings are printed but don't fail it. See
[The Build](/reference/the-build).

If there's no `.keyline/` anywhere above it, `build` starts a new project just like `init`
would.

## `keyline dev`

```sh
npx keyline dev [--dist <dir>]
```

Builds once, then watches `tokens.json`, `utils/` and every local file your utils import and
rebuilds whenever something changes. If a build fails, the last good `_generated/` stays in
place so your app keeps working while you fix it. It takes the same options as `build`.

## `keyline add util <name>`

```sh
npx keyline add util border
```

Creates `.keyline/utils/border.ts` and an empty `custom.border` in `tokens.json`, then builds.
The name can be kebab-case or camelCase, so `drop-shadow` makes `utils/dropShadow.ts` and
`makeDropShadow`. It refuses a built-in's name and won't overwrite a util file or `custom` entry
that already exists. See [Writing a Util](/guides/custom-utils/writing-a-util).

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
printed. The default, `info`, shows each build step and `warn` only shows warnings and errors.

All commands take `--help` (`-h`).
