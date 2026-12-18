import { HTTPError } from "@green-flash/http-errors";
import type { Context } from "hono";

import type { AppEnv } from "./platform.env.ts";

/** The signed-in user's id, or a 401 for routes that need one. */
export function requireUserId(c: Context<AppEnv>): string {
  const userId = c.var.session?.userId;
  if (!userId) throw HTTPError.unauthenticated("Sign in to do this.");
  return userId;
}
