import { z } from "@hono/zod-openapi";

import { listEnvelope } from "../../platform/index.ts";

export const CommentSchema = z
  .object({
    comment_id: z.string(),
    issue_id: z.string(),
    author_person_id: z.string(),
    body_markdown: z.string(),
    created_at: z.iso.datetime()
  })
  .openapi("Comment");

export const CommentListSchema = listEnvelope(CommentSchema, "CommentList");

export const CreateCommentBodySchema = z
  .object({ body_markdown: z.string().min(1).max(5000) })
  .openapi("CreateCommentBody");
