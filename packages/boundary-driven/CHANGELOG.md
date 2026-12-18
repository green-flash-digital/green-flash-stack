# boundary-driven

## 0.1.0

### Minor Changes

- a6d0179: First release of Boundary-Driven Architecture's tooling. `@boundary-driven/core` checks an app's imports against the architecture's rules (barrel-only units, one-way layers, no relative escapes, no cycles), configured by an optional `boundary-driven.config.ts`. The `boundary-driven` CLI runs that check with `boundary-driven check` and scaffolds a new Vite + React app with `boundary-driven create <dir>`.

### Patch Changes

- Updated dependencies [a6d0179]
  - @boundary-driven/core@0.1.0
