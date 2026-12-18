import { OpenAPIHono } from "@hono/zod-openapi";

import { handleError, withDb, withLatency, type AppEnv } from "./platform/index.ts";
import { authRoute, withAuthenticatedSession } from "./routes/auth/index.ts";
import { commentsRoute } from "./routes/comments/index.ts";
import { issuesRoute } from "./routes/issues/index.ts";
import { peopleRoute } from "./routes/people/index.ts";
import { projectsRoute } from "./routes/projects/index.ts";
import { searchRoute } from "./routes/search/index.ts";

/**
 * The root app only wires things together: middleware, the error shape,
 * one sub app per resource, and the generated OpenAPI document.
 */
export function createApp() {
  const app = new OpenAPIHono<AppEnv>();

  app.onError(handleError);
  app.use("*", withLatency, withDb, withAuthenticatedSession);

  app
    .route("/", authRoute)
    .route("/", peopleRoute)
    .route("/", projectsRoute)
    .route("/", issuesRoute)
    .route("/", commentsRoute)
    .route("/", searchRoute);

  app.doc31("/openapi.json", {
    openapi: "3.1.0",
    info: {
      title: "Issue tracker API",
      version: "1.0.0",
      description: "Backend for the Boundary-Driven Architecture showcase apps."
    }
  });

  return app;
}
