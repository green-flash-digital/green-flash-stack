import { and, desc, eq, getTableColumns, max, or, sql } from "drizzle-orm";

import { issues, projects, type Database } from "../../db/index.ts";
import type { CreateIssueBody, IssueFilters, UpdateIssueBody } from "./issues.schemas.ts";

/** Filters combine with AND. Newest activity first. */
export const listIssues = (db: Database, filters: IssueFilters) =>
  db
    .select()
    .from(issues)
    .where(
      and(
        filters.project_id ? eq(issues.project_id, filters.project_id) : undefined,
        filters.assignee_person_id
          ? eq(issues.assignee_person_id, filters.assignee_person_id)
          : undefined,
        filters.status ? eq(issues.status, filters.status) : undefined,
        filters.priority ? eq(issues.priority, filters.priority) : undefined
      )
    )
    .orderBy(desc(issues.updated_at));

export const findIssue = (db: Database, issueId: string) =>
  db.select().from(issues).where(eq(issues.issue_id, issueId)).get();

export async function createIssue(
  db: Database,
  project: { project_id: string; project_key: string },
  body: CreateIssueBody,
  reporterPersonId: string
) {
  const last = await db
    .select({ n: max(issues.issue_number) })
    .from(issues)
    .where(eq(issues.project_id, project.project_id))
    .get();
  const number = (last?.n ?? 0) + 1;
  const now = new Date().toISOString();
  return db
    .insert(issues)
    .values({
      issue_id: `iss_${project.project_key.toLowerCase()}_${number}`,
      issue_number: number,
      project_id: project.project_id,
      title: body.title,
      body_markdown: body.body_markdown ?? null,
      status: "TODO",
      issue_type: body.issue_type,
      priority: body.priority,
      assignee_person_id: body.assignee_person_id ?? null,
      reporter_person_id: reporterPersonId,
      created_at: now,
      updated_at: now
    })
    .returning()
    .get();
}

export const updateIssue = (db: Database, issueId: string, changes: UpdateIssueBody) =>
  db
    .update(issues)
    .set({ ...changes, updated_at: new Date().toISOString() })
    .where(eq(issues.issue_id, issueId))
    .returning()
    .get();

/** Matches a title, or a key like "WEB-104". */
export const searchIssues = (db: Database, pattern: string) =>
  db
    .select(getTableColumns(issues))
    .from(issues)
    .innerJoin(projects, eq(projects.project_id, issues.project_id))
    .where(
      or(
        sql`${issues.title} like ${pattern} escape '\\'`,
        sql`(${projects.project_key} || '-' || ${issues.issue_number}) like ${pattern} escape '\\'`
      )
    )
    .orderBy(desc(issues.updated_at))
    .limit(10);
