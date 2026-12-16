/**
 * Builds these tokens (`node scripts/keyline.ts`), or rebuilds them on every
 * change (`--watch`), with @keylinejs/core: the same build the `keyline` CLI
 * runs. The CLI can't be a dependency here: it depends on @keylinejs/studio,
 * which is styled with these tokens, so turbo would see a cycle
 * (keyline → @keylinejs/studio → @keylinejs/studio-tokens → keyline).
 */
import { Keyline } from "@keylinejs/core/node";

const watch = process.argv.includes("--watch");
const keyline = new Keyline({ env: watch ? "development" : "production" });

if (watch) await keyline.dev();
else if (!(await keyline.build())) process.exitCode = 1;
