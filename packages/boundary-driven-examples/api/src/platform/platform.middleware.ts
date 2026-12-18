import { defineMiddleware } from "hono/handler";

import { createDb } from "../db/index.ts";
import type { AppEnv } from "./platform.env.ts";

/** Puts a Drizzle client on `c.var.db` for the request. */
export const withDb = defineMiddleware<AppEnv>(async (c, next) => {
  c.set("db", createDb(c.env.DB));
  await next();
});

/** Waits `LATENCY_MS` before every response, so loading states are visible. */
export const withLatency = defineMiddleware<AppEnv>(async (c, next) => {
  const ms = Number(c.env?.LATENCY_MS ?? 0);
  if (ms > 0) await new Promise((r) => setTimeout(r, ms));
  await next();
});
