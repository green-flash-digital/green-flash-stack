import { ValidationError } from "@green-flash/http-errors";
import { createRoute, z } from "@hono/zod-openapi";

import type { Database } from "../../db/index.ts";
import {
  createRouter,
  envelope,
  errorResponses,
  findOr404,
  json,
  jsonBody,
  requireUserId,
  signedInErrorResponses
} from "../../platform/index.ts";
import { findPerson } from "../people/index.ts";
import { findProject } from "../projects/index.ts";
import { createIssue, findIssue, listIssues, updateIssue } from "./issues.queries.ts";
import {
  CreateIssueBodySchema,
  IssueFiltersSchema,
  IssueListSchema,
  IssueSchema,
  UpdateIssueBodySchema
} from "./issues.schemas.ts";

/** An unknown assignee is the caller's mistake, so it's a field error, not a 500 from the foreign key. */
async function assertAssigneeExists(db: Database, personId: string | null | undefined) {
  if (personId && !(await findPerson(db, personId))) {
    throw new ValidationError({ assignee_person_id: [`No person with id '${personId}'.`] });
  }
}

export const issuesRoute = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/issues",
      tags: ["issues"],
      summary: "List issues",
      description: "Filters combine with AND. Sorted by updated_at, newest first.",
      request: { query: IssueFiltersSchema },
      responses: { 200: json(IssueListSchema, "Issues"), ...errorResponses }
    }),
    async (c) => c.json(envelope(await listIssues(c.var.db, c.req.valid("query"))), 200)
  )
  .openapi(
    createRoute({
      method: "post",
      path: "/projects/{project_id}/issues",
      tags: ["issues"],
      summary: "Create an issue",
      request: {
        params: z.object({ project_id: z.string() }),
        body: jsonBody(CreateIssueBodySchema)
      },
      responses: { 201: json(IssueSchema, "The created issue"), ...signedInErrorResponses }
    }),
    async (c) => {
      const reporterId = requireUserId(c);
      const { project_id } = c.req.valid("param");
      const body = c.req.valid("json");
      const project = findOr404(await findProject(c.var.db, project_id), `Project '${project_id}'`);
      await assertAssigneeExists(c.var.db, body.assignee_person_id);
      return c.json(await createIssue(c.var.db, project, body, reporterId), 201);
    }
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/issues/{issue_id}",
      tags: ["issues"],
      summary: "Get an issue",
      request: { params: z.object({ issue_id: z.string() }) },
      responses: { 200: json(IssueSchema, "An issue"), ...errorResponses }
    }),
    async (c) => {
      const { issue_id } = c.req.valid("param");
      return c.json(findOr404(await findIssue(c.var.db, issue_id), `Issue '${issue_id}'`), 200);
    }
  )
  .openapi(
    createRoute({
      method: "patch",
      path: "/issues/{issue_id}",
      tags: ["issues"],
      summary: "Update an issue",
      request: {
        params: z.object({ issue_id: z.string() }),
        body: jsonBody(UpdateIssueBodySchema)
      },
      responses: { 200: json(IssueSchema, "The updated issue"), ...signedInErrorResponses }
    }),
    async (c) => {
      requireUserId(c);
      const { issue_id } = c.req.valid("param");
      const changes = c.req.valid("json");
      await assertAssigneeExists(c.var.db, changes.assignee_person_id);
      return c.json(
        findOr404(await updateIssue(c.var.db, issue_id, changes), `Issue '${issue_id}'`),
        200
      );
    }
  );
