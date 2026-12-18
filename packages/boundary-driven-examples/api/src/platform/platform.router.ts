import { HTTPError } from "@green-flash/http-errors";
import { OpenAPIHono } from "@hono/zod-openapi";

import type { AppEnv } from "./platform.env.ts";

/**
 * Every sub app starts here, so they all reject invalid input the same
 * way: an `HTTPError.validation` with field errors keyed by the wire names.
 */
export const createRouter = () =>
  new OpenAPIHono<AppEnv>({
    defaultHook: (result) => {
      if (!result.success) throw HTTPError.validation(result.error);
    }
  });
