/**
 * Turborepo remote cache backed by R2.
 *
 * Every route needs `Authorization: Bearer <TURBO_TOKEN>`. Features are
 * mounted below; turbo calls the Remote Cache API with a `/v8` prefix and
 * the spec lists it without one, so artifacts is mounted at both.
 */
import { Hono } from "hono";

import type { AppEnv } from "./env.ts";
import { artifacts } from "./features/artifacts/index.ts";
import { errorBody } from "./lib/errors.ts";
import { requireToken } from "./middleware/auth.ts";

export type { TurboCacheEnv } from "./env.ts";

const app = new Hono<AppEnv>({ strict: false });

app.use("*", requireToken);

app.route("/v8/artifacts", artifacts);
app.route("/artifacts", artifacts);

app.notFound((c) => c.json(errorBody("not_found", "Not found"), 404));

export default app;
