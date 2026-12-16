---
"@fizmoo/core": patch
"fizmoo": patch
"keyline": patch
---

Generated CLI entry files (`bin/index.js`) start with `#!/usr/bin/env node`. Without it, npm's bin link ran the file as a shell script, so `npx <cli>` failed outside yarn.

`fizmoo` and `keyline` now list the files they publish, so their tarballs include the whole generated `bin/` (manifest and commands), not only `bin/index.js`.
