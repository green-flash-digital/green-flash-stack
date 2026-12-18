import type { paths } from "#domain/api-client";
import { createEndpoints } from "#platform/data";

import { toComment } from "./comment.model.ts";

const api = createEndpoints<paths>()({
  "/issues/{issue_id}/comments": (raw) => raw.results.map(toComment)
});

/** Oldest first. */
export const commentsQuery = (issueId: string) =>
  api.get("/issues/{issue_id}/comments", { path: { issue_id: issueId } });

export const addComment = api.mutation({
  method: "post",
  path: "/issues/{issue_id}/comments",
  toRequest: ({ issueId, body }: { issueId: string; body: string }) => ({
    path: { issue_id: issueId },
    body: { body_markdown: body }
  }),
  normalize: toComment
});
