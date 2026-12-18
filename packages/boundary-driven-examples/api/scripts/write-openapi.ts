/**
 * Writes openapi.json next to package.json. It's committed, so a change to
 * the API shows up as a diff in the spec.
 */
import { writeFile } from "node:fs/promises";

import { createApp } from "../src/app.ts";

// The spec never touches the database, so stand-in bindings are enough. The
// auth vars are still needed: the session middleware builds Better Auth on
// every request, this one included.
const env = {
  DB: {} as D1Database,
  LATENCY_MS: "0",
  BETTER_AUTH_URL: "http://localhost:4100",
  BETTER_AUTH_SECRET: "openapi-generation-only-not-a-secret",
  TRUSTED_ORIGINS: "http://localhost:5173"
};
const res = await createApp().request("/openapi.json", {}, env);
const spec = await res.json();
// Never commit an error response as the spec.
if (!res.ok) throw new Error(`/openapi.json returned ${res.status}: ${JSON.stringify(spec)}`);
const out = decodeURIComponent(new URL("../openapi.json", import.meta.url).pathname);
await writeFile(out, `${JSON.stringify(spec, null, 2)}\n`);
console.log(`Wrote ${out}`);
