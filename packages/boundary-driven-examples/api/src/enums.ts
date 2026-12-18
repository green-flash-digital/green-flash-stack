/**
 * Enum values shared by the database schema and the wire schemas, so a
 * column and the response field it feeds can't disagree.
 */
export const ISSUE_STATUSES = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "CANCELED"
] as const;
export const ISSUE_TYPES = ["BUG", "TASK", "FEATURE"] as const;
export const ISSUE_PRIORITIES = ["NONE", "LOW", "MEDIUM", "HIGH", "URGENT"] as const;

/** Statuses that count as closed when computing a project's open issues. */
export const CLOSED_STATUSES = ["DONE", "CANCELED"] as const;
