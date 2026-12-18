import type { Database } from "../db/index.ts";

/** Who is making the request, if anyone. Set by the auth sub app's session middleware. */
export type RequestSession = { userId: string };

/** Bindings and per-request variables every route can read from `c`. */
export type AppEnv = {
  Bindings: Env;
  Variables: { db: Database; session: RequestSession | null };
};
