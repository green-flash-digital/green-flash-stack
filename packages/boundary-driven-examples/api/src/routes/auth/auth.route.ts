import { createRouter } from "../../platform/index.ts";
import { createAuth } from "./auth.server.ts";

/**
 * Better Auth serves its own endpoints (sign up, sign in, sign out, get
 * session, etc...) under /auth. They aren't in openapi.json because Better
 * Auth defines them, not this API. Its error responses are Better Auth's
 * own shape, not `ErrorResponse`.
 */
export const authRoute = createRouter().on(["GET", "POST"], "/auth/*", (c) =>
  createAuth(c.env, c.var.db).handler(c.req.raw)
);
