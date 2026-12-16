import type { MiddlewareHandler } from "hono";
import { bearerAuth } from "hono/bearer-auth";

import type { AppEnv } from "../env.ts";
import { errorBody } from "../lib/errors.ts";

const unauthorized = { message: errorBody("unauthorized", "Missing or invalid bearer token") };

/**
 * Requires `Authorization: Bearer <TURBO_TOKEN>`. The token lives in env, so
 * the bearerAuth middleware is built per request. With no token configured,
 * every request is refused.
 */
export const requireToken: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.env.TURBO_TOKEN) {
    return c.json(errorBody("unauthorized", "TURBO_TOKEN is not configured"), 401);
  }
  const auth = bearerAuth({
    token: c.env.TURBO_TOKEN,
    noAuthenticationHeader: unauthorized,
    invalidToken: unauthorized,
    invalidAuthenticationHeader: {
      message: errorBody("bad_request", "Malformed Authorization header")
    }
  }) as MiddlewareHandler<AppEnv>;
  return auth(c, next);
};
