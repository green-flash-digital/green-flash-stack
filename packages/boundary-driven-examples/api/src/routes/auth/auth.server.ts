import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import * as tables from "../../db/index.ts";
import type { Database } from "../../db/index.ts";

/** Readable ids per model. A user's id is also their person id. */
const ID_PREFIX = { user: "per", session: "ses", account: "acc", verification: "ver" } as const;

/**
 * Better Auth needs the D1 binding, which only exists inside a request, so
 * the instance is built per request instead of once at import time.
 */
export function createAuth(env: Env, db: Database) {
  return betterAuth({
    basePath: "/auth",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: env.TRUSTED_ORIGINS.split(",").map((origin) => origin.trim()),
    database: drizzleAdapter(db, { provider: "sqlite", schema: tables }),
    emailAndPassword: { enabled: true },
    advanced: {
      database: {
        generateId: ({ model }) =>
          `${ID_PREFIX[model as keyof typeof ID_PREFIX] ?? model}_${crypto.randomUUID()}`
      }
    },
    databaseHooks: {
      user: {
        create: {
          // Every user is a person in the issue tracker, sharing the same id.
          after: async (user) => {
            await db.insert(tables.people).values({
              person_id: user.id,
              display_name: user.name,
              email_address: user.email,
              job_title: null,
              avatar_hue: hueFor(user.id),
              created_at: user.createdAt.toISOString()
            });
          }
        }
      }
    }
  });
}

export type Auth = ReturnType<typeof createAuth>;

/** A stable avatar hue from an id, so new people don't all look the same. */
function hueFor(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return hash;
}
