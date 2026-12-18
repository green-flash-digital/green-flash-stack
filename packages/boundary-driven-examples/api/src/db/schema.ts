/**
 * The D1 tables. Column names match the wire format, so most rows go out
 * as they come in. Derived values (like a project's open issue count) are
 * computed in queries, never stored.
 */
import { index, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from "../enums.ts";
import { user } from "./auth-schema.ts";

/** Every person is a Better Auth user with the same id. Deleting the user deletes the person. */
export const people = sqliteTable("people", {
  person_id: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  display_name: text().notNull(),
  email_address: text().notNull().unique(),
  job_title: text(),
  avatar_hue: integer().notNull(),
  created_at: text().notNull()
});

export const projects = sqliteTable("projects", {
  project_id: text().primaryKey(),
  project_key: text().notNull().unique(),
  project_name: text().notNull(),
  description: text(),
  lead_person_id: text().references(() => people.person_id),
  created_at: text().notNull()
});

export const issues = sqliteTable(
  "issues",
  {
    issue_id: text().primaryKey(),
    issue_number: integer().notNull(),
    project_id: text()
      .notNull()
      .references(() => projects.project_id),
    title: text().notNull(),
    body_markdown: text(),
    status: text({ enum: ISSUE_STATUSES }).notNull(),
    issue_type: text({ enum: ISSUE_TYPES }).notNull(),
    priority: text({ enum: ISSUE_PRIORITIES }).notNull(),
    assignee_person_id: text().references(() => people.person_id),
    reporter_person_id: text()
      .notNull()
      .references(() => people.person_id),
    created_at: text().notNull(),
    updated_at: text().notNull()
  },
  (t) => [
    unique("issues_project_number").on(t.project_id, t.issue_number),
    index("issues_updated_at").on(t.updated_at),
    index("issues_assignee").on(t.assignee_person_id)
  ]
);

export const comments = sqliteTable(
  "comments",
  {
    comment_id: text().primaryKey(),
    issue_id: text()
      .notNull()
      .references(() => issues.issue_id),
    author_person_id: text()
      .notNull()
      .references(() => people.person_id),
    body_markdown: text().notNull(),
    created_at: text().notNull()
  },
  (t) => [index("comments_issue").on(t.issue_id, t.created_at)]
);
