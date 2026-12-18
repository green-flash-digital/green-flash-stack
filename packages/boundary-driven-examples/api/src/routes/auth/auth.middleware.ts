import { defineMiddleware } from "hono/handler";

import type { AppEnv } from "../../platform/index.ts";
import { createAuth } from "./auth.server.ts";

/**
 * Reads the session cookie and puts `{ userId }` on `c.var.session`, or
 * null. It never rejects a request: routes that need a user call
 * `requireUserId(c)`.
 */
export const withAuthenticatedSession = defineMiddleware<AppEnv>(async (c, next) => {
  const result = await createAuth(c.env, c.var.db).api.getSession({
    headers: c.req.raw.headers
  });
  c.set("session", result ? { userId: result.user.id } : null);
  await next();
});
