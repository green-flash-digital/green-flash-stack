# @boundary-driven/core

The rules behind Boundary-Driven Architecture, as a library. The [`boundary-driven`](https://www.npmjs.com/package/boundary-driven) CLI runs them with `boundary-driven check`. Import this package to run them from your own scripts or tests, or to type a `boundary-driven.config.ts`.

```ts
import { checkArchitecture, formatResult, loadConfig } from "@boundary-driven/core";

const result = checkArchitecture(await loadConfig(process.cwd()));
console.log(formatResult(result));
if (result.violations.length > 0) process.exitCode = 1;
```

- **`loadConfig(root)`** - reads `boundary-driven.config.ts` (or `.js`/`.mjs`) from `root` and fills in the defaults. If there's no config file, it returns the defaults.
- **`resolveConfig(root, config)`** - the same, for a config object you already have
- **`checkArchitecture(config)`** - returns `{ files, units, violations }`. Each violation has a `file`, `line`, `rule` and `message`. It throws only if the source folder doesn't exist.
- **`formatResult(result)`** - turns a result into terminal output
- **`defineConfig(config)`** - adds types to a config file
- **`importsOf(source)`** - the imports and re-exports in a file, found by TypeScript's own scanner

Imports are read with TypeScript's scanner, not a regex, so an import written inside a string or a comment isn't counted.
