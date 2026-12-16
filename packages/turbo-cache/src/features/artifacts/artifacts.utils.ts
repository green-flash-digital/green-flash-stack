import type { Context, MiddlewareHandler } from "hono";

import type { AppEnv } from "../../env.ts";
import { errorBody } from "../../lib/errors.ts";

export const HASH_RE = /^[a-fA-F0-9]+$/;
export const TAG_MAX_LENGTH = 600;

/**
 * The team segment of the storage key: the `teamId` or `slug` turbo sends
 * (from TURBO_TEAM), so one deployment can serve several repos.
 */
export function teamOf(c: Context<AppEnv>): string {
  const team = c.req.query("teamId") ?? c.req.query("slug") ?? "default";
  // Keep the key prefix to one path segment.
  return team.replaceAll("/", "_");
}

/** Artifacts are stored at `<team>/<hash>`. */
export const keyOf = (c: Context<AppEnv>, hash = c.req.param("hash")) => `${teamOf(c)}/${hash}`;

/** Rejects a `:hash` param that isn't hex. */
export const validHash: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!HASH_RE.test(c.req.param("hash") ?? "")) {
    return c.json(errorBody("bad_request", "Invalid artifact hash"), 400);
  }
  await next();
};

/** The x-artifact-* upload headers, as R2 custom metadata. */
export function metadataFromHeaders(c: Context<AppEnv>): Record<string, string> {
  const metadata: Record<string, string> = {};
  const fields = {
    duration: "x-artifact-duration",
    tag: "x-artifact-tag",
    sha: "x-artifact-sha",
    dirtyHash: "x-artifact-dirty-hash"
  } as const;
  for (const [key, header] of Object.entries(fields)) {
    const value = c.req.header(header);
    if (value) metadata[key] = value;
  }
  return metadata;
}

/** The download headers for a stored artifact. */
export function artifactHeaders(object: R2Object): Headers {
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Length": String(object.size)
  });
  const meta = object.customMetadata ?? {};
  if (meta.duration) headers.set("x-artifact-duration", meta.duration);
  if (meta.tag) headers.set("x-artifact-tag", meta.tag);
  if (meta.sha) headers.set("x-artifact-sha", meta.sha);
  if (meta.dirtyHash) headers.set("x-artifact-dirty-hash", meta.dirtyHash);
  return headers;
}
