import { createRoute, z } from "@hono/zod-openapi";

import { createRouter, envelope, errorResponses, findOr404, json } from "../../platform/index.ts";
import { findProject, listProjects } from "./projects.queries.ts";
import { ProjectListSchema, ProjectSchema } from "./projects.schemas.ts";

export const projectsRoute = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/projects",
      tags: ["projects"],
      summary: "List projects",
      responses: { 200: json(ProjectListSchema, "Projects") }
    }),
    async (c) => c.json(envelope(await listProjects(c.var.db)), 200)
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/projects/{project_id}",
      tags: ["projects"],
      summary: "Get a project",
      request: { params: z.object({ project_id: z.string() }) },
      responses: { 200: json(ProjectSchema, "A project"), ...errorResponses }
    }),
    async (c) => {
      const { project_id } = c.req.valid("param");
      return c.json(
        findOr404(await findProject(c.var.db, project_id), `Project '${project_id}'`),
        200
      );
    }
  );
