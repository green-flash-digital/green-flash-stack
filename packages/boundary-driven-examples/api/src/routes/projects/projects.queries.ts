import { and, count, eq, getTableColumns, notInArray, or, sql, type SQL } from "drizzle-orm";

import { issues, projects, type Database } from "../../db/index.ts";
import { CLOSED_STATUSES } from "../../enums.ts";

/** Projects with their open issue count, which is computed, never stored. */
function selectProjects(db: Database, where?: SQL) {
  const openIssues = db
    .select({ n: count() })
    .from(issues)
    .where(
      and(
        eq(issues.project_id, projects.project_id),
        notInArray(issues.status, [...CLOSED_STATUSES])
      )
    );
  return db
    .select({ ...getTableColumns(projects), open_issue_count: sql<number>`(${openIssues})` })
    .from(projects)
    .where(where)
    .orderBy(projects.project_key);
}

export const listProjects = (db: Database) => selectProjects(db);

export const findProject = async (db: Database, projectId: string) =>
  (await selectProjects(db, eq(projects.project_id, projectId)))[0];

export const searchProjects = (db: Database, pattern: string) =>
  selectProjects(
    db,
    or(
      sql`${projects.project_name} like ${pattern} escape '\\'`,
      sql`${projects.project_key} like ${pattern} escape '\\'`
    )
  ).limit(10);
