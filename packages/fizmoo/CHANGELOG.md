# fizmoo

## 0.1.6

### Patch Changes

- 7284e43: Published from GitHub Actions with npm trusted publishing (OIDC), so every version carries provenance. `repository` now points at this repo and the package's folder.
- Updated dependencies [7284e43]
  - @fizmoo/core@0.1.6

## 0.1.5

### Patch Changes

- c04adb1: Generated CLI entry files (`bin/index.js`) start with `#!/usr/bin/env node`. Without it, npm's bin link ran the file as a shell script, so `npx <cli>` failed outside yarn.

  `fizmoo` and `keyline` now list the files they publish, so their tarballs include the whole generated `bin/` (manifest and commands), not only `bin/index.js`.

- Updated dependencies [c04adb1]
  - @fizmoo/core@0.1.5

## 0.1.4

### Patch Changes

- 778b8ad: Adds `@fizmoo/core` as required dependency
- Updated dependencies [778b8ad]
  - @fizmoo/core@0.1.4
  - @fizmoo/runtime@0.1.4

## 0.1.3

### Patch Changes

- fd72b5d: Upgrades dependencies
- Updated dependencies [fd72b5d]
  - @fizmoo/core@0.1.3
  - @fizmoo/runtime@0.1.3

## 0.1.2

### Patch Changes

- 708b339: Removes the yarn workspace\* protocol to ensure that changesets can properly version each package
- Updated dependencies [708b339]
  - @fizmoo/runtime@0.1.2
  - @fizmoo/core@0.1.2

## 0.1.1

### Patch Changes

- cb4409e: Configures the publishConfig key in the package.json to publically publish the fizmoo package
  - @fizmoo/runtime@0.1.1
  - @fizmoo/core@0.1.1

## 0.1.0

### Minor Changes

- c7ab419: This release is the first beta release for the `fizmoo` CLI framework. More changelogs and releases will be updated as time goes on.

### Patch Changes

- Updated dependencies [c7ab419]
  - @fizmoo/runtime@0.1.0
  - @fizmoo/core@0.1.0
