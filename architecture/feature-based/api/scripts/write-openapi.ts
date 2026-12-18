/**
 * Writes openapi.json next to package.json. It's committed, so a change to
 * the API shows up as a diff in the spec.
 */
import { writeFile } from "node:fs/promises";

import { createApp } from "../src/app.ts";

// The spec never touches the database, so a stand-in binding is enough.
const env = { DB: {} as D1Database, LATENCY_MS: "0" };
const res = await createApp().request("/openapi.json", {}, env);
const spec = await res.json();
const out = decodeURIComponent(new URL("../openapi.json", import.meta.url).pathname);
await writeFile(out, `${JSON.stringify(spec, null, 2)}\n`);
console.log(`Wrote ${out}`);
