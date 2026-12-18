import { createRoute, z } from "@hono/zod-openapi";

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
import { findIssue } from "../issues/index.ts";
import { createComment, listComments } from "./comments.queries.ts";
import { CommentListSchema, CommentSchema, CreateCommentBodySchema } from "./comments.schemas.ts";

export const commentsRoute = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/issues/{issue_id}/comments",
      tags: ["comments"],
      summary: "List an issue's comments",
      request: { params: z.object({ issue_id: z.string() }) },
      responses: { 200: json(CommentListSchema, "Comments, oldest first"), ...errorResponses }
    }),
    async (c) => {
      const { issue_id } = c.req.valid("param");
      findOr404(await findIssue(c.var.db, issue_id), `Issue '${issue_id}'`);
      return c.json(envelope(await listComments(c.var.db, issue_id)), 200);
    }
  )
  .openapi(
    createRoute({
      method: "post",
      path: "/issues/{issue_id}/comments",
      tags: ["comments"],
      summary: "Comment on an issue",
      request: {
        params: z.object({ issue_id: z.string() }),
        body: jsonBody(CreateCommentBodySchema)
      },
      responses: { 201: json(CommentSchema, "The created comment"), ...signedInErrorResponses }
    }),
    async (c) => {
      const authorId = requireUserId(c);
      const { issue_id } = c.req.valid("param");
      findOr404(await findIssue(c.var.db, issue_id), `Issue '${issue_id}'`);
      const { body_markdown } = c.req.valid("json");
      return c.json(await createComment(c.var.db, issue_id, authorId, body_markdown), 201);
    }
  );
