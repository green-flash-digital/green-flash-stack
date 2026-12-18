import { eq } from "drizzle-orm";

import { comments, type Database } from "../../db/index.ts";

/** Oldest first, so a thread reads top to bottom. */
export const listComments = (db: Database, issueId: string) =>
  db.select().from(comments).where(eq(comments.issue_id, issueId)).orderBy(comments.created_at);

export const createComment = (
  db: Database,
  issueId: string,
  authorPersonId: string,
  bodyMarkdown: string
) =>
  db
    .insert(comments)
    .values({
      comment_id: `cmt_${issueId.slice(4)}_${crypto.randomUUID().slice(0, 8)}`,
      issue_id: issueId,
      author_person_id: authorPersonId,
      body_markdown: bodyMarkdown,
      created_at: new Date().toISOString()
    })
    .returning()
    .get();
