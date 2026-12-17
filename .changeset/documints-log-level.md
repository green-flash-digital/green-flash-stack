---
"documints": minor
---

Clearer, quieter `documints build` output:

- `documints dev` and `documints build` now print `info` and above by default. Debug output (every render and routing step) is off unless you ask for it.
- Add `--log-level` (`-l`) to `dev` and `build`: `trace`, `debug`, `info`, `warn`, `error` or `fatal`. An unknown level exits with an error listing the valid ones.
- Add the `DOCUMINTS_LOG_LEVEL` environment variable, for CI. `--log-level` wins when both are set.
- `documints build` now shows each step as it runs (routes, client bundle, server bundle, prerendering with a live page count, extras and search) with what it produced and how long it took, then the output folder's size and the total time. Warnings print after the steps, and a failed build marks the step that failed.
