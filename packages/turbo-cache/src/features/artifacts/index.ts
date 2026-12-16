/**
 * The Remote Cache API's artifact routes
 * (https://turborepo.dev/docs/openapi). Expects auth to be applied upstream.
 */
import { Hono } from "hono";

import type { AppEnv } from "../../env.ts";
import { errorBody } from "../../lib/errors.ts";
import {
  artifactHeaders,
  HASH_RE,
  keyOf,
  metadataFromHeaders,
  TAG_MAX_LENGTH,
  validHash
} from "./artifacts.utils.ts";

export const artifacts = new Hono<AppEnv>();

artifacts.get("/status", (c) => c.json({ status: "enabled" }));

// Usage analytics aren't kept; acknowledge so turbo doesn't log errors.
artifacts.post("/events", (c) => c.body(null, 200));

// Batch lookup: { hashes } -> { [hash]: info | null | { error } }
artifacts.post("/", async (c) => {
  const body = await c.req.json().catch(() => undefined);
  const hashes = (body as { hashes?: unknown } | undefined)?.hashes;
  if (!Array.isArray(hashes) || !hashes.every((h) => typeof h === "string")) {
    return c.json(errorBody("bad_request", "Body must be { hashes: string[] }"), 400);
  }

  const entries = await Promise.all(
    hashes.map(async (hash: string) => {
      if (!HASH_RE.test(hash)) return [hash, { error: { message: "Invalid hash" } }] as const;
      const object = await c.env.TURBO_CACHE.head(keyOf(c, hash));
      if (!object) return [hash, null] as const;
      const meta = object.customMetadata ?? {};
      return [
        hash,
        {
          size: object.size,
          taskDurationMs: Number(meta.duration ?? 0),
          ...(meta.tag ? { tag: meta.tag } : {})
        }
      ] as const;
    })
  );
  return c.json(Object.fromEntries(entries));
});

// Hono routes HEAD requests here too (and drops the body), so answer them
// from metadata instead of fetching the object.
artifacts.get("/:hash", validHash, async (c) => {
  if (c.req.method === "HEAD") {
    const object = await c.env.TURBO_CACHE.head(keyOf(c));
    if (!object) return c.body(null, 404);
    return c.body(null, 200, Object.fromEntries(artifactHeaders(object)));
  }
  const object = await c.env.TURBO_CACHE.get(keyOf(c));
  if (!object) return c.json(errorBody("not_found", "Artifact not found"), 404);
  return new Response(object.body, { status: 200, headers: artifactHeaders(object) });
});

artifacts.put("/:hash", validHash, async (c) => {
  const body = c.req.raw.body;
  if (!body) return c.json(errorBody("bad_request", "Missing request body"), 400);
  if (c.req.header("Content-Length") === undefined) {
    return c.json(errorBody("bad_request", "Content-Length header is required"), 400);
  }
  const tag = c.req.header("x-artifact-tag");
  if (tag && tag.length > TAG_MAX_LENGTH) {
    return c.json(
      errorBody("bad_request", `x-artifact-tag exceeds ${TAG_MAX_LENGTH} characters`),
      400
    );
  }

  await c.env.TURBO_CACHE.put(keyOf(c), body, {
    httpMetadata: { contentType: "application/octet-stream" },
    customMetadata: metadataFromHeaders(c)
  });
  return c.json({ urls: [c.req.path] }, 202);
});
