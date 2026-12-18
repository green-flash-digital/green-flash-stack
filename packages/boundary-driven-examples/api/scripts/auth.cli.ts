/**
 * Only for the Better Auth CLI (`yarn auth:generate`), which needs a static
 * `auth` export to read the schema from. The real instance is built per
 * request in src/routes/auth/auth.server.ts with the same options.
 */
import type { Database } from "../src/db/index.ts";
import { createAuth } from "../src/routes/auth/auth.server.ts";

export const auth = createAuth(
  {
    BETTER_AUTH_URL: "http://localhost:4100",
    BETTER_AUTH_SECRET: "cli-only-not-a-real-secret-cli-only",
    TRUSTED_ORIGINS: ""
  } as Env,
  {} as Database
);
