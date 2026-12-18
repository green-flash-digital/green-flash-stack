import { z } from "@hono/zod-openapi";

import { listEnvelope } from "../../platform/index.ts";

export const ProjectSchema = z
  .object({
    project_id: z.string().openapi({ example: "prj_web" }),
    project_key: z.string().openapi({ example: "WEB" }),
    project_name: z.string(),
    description: z.string().nullable(),
    lead_person_id: z.string().nullable(),
    open_issue_count: z.number().int(),
    created_at: z.iso.datetime()
  })
  .openapi("Project");

export const ProjectListSchema = listEnvelope(ProjectSchema, "ProjectList");
