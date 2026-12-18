import type { Wire } from "#domain/api-client";

export type Comment = {
  id: string;
  issueId: string;
  authorId: string;
  body: string;
  createdAt: Date;
};

export function toComment(raw: Wire["Comment"]): Comment {
  return {
    id: raw.comment_id,
    issueId: raw.issue_id,
    authorId: raw.author_person_id,
    body: raw.body_markdown,
    createdAt: new Date(raw.created_at)
  };
}
