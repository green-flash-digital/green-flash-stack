# @fizmoo/core

## 0.1.6

### Patch Changes

- 7284e43: Published from GitHub Actions with npm trusted publishing (OIDC), so every version carries provenance. `repository` now points at this repo and the package's folder.
- Updated dependencies [7284e43]
  - @green-flash/ts-utils@0.2.3

## 0.1.5

### Patch Changes

- c04adb1: Generated CLI entry files (`bin/index.js`) start with `#!/usr/bin/env node`. Without it, npm's bin link ran the file as a shell script, so `npx <cli>` failed outside yarn.

  `fizmoo` and `keyline` now list the files they publish, so their tarballs include the whole generated `bin/` (manifest and commands), not only `bin/index.js`.

## 0.1.4

### Patch Changes

- 778b8ad: Adds `@fizmoo/core` as required dependency

## 0.1.3

### Patch Changes

- fd72b5d: Upgrades dependencies

## 0.1.2

## 0.1.1

## 0.1.0

### Minor Changes

- c7ab419: This release is the first beta release for the `fizmoo` CLI framework. More changelogs and releases will be updated as time goes on.
