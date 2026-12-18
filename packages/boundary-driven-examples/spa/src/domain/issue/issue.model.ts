import type { Wire } from "#domain/api-client";

export type IssueStatus = "backlog" | "todo" | "in-progress" | "in-review" | "done" | "canceled";
export type IssueType = "bug" | "task" | "feature";
export type IssuePriority = "none" | "low" | "medium" | "high" | "urgent";

export type Issue = {
  id: string;
  number: number;
  projectId: string;
  title: string;
  body: string | null;
  status: IssueStatus;
  type: IssueType;
  priority: IssuePriority;
  assigneeId: string | null;
  reporterId: string;
  createdAt: Date;
  updatedAt: Date;
};

// The wire's SCREAMING_CASE enums ↔ the app's. Typed both ways, so a new
// backend value is a compile error here instead of a blank badge in the UI.

const STATUS_FROM_WIRE = {
  BACKLOG: "backlog",
  TODO: "todo",
  IN_PROGRESS: "in-progress",
  IN_REVIEW: "in-review",
  DONE: "done",
  CANCELED: "canceled"
} as const satisfies Record<Wire["IssueStatus"], IssueStatus>;

const TYPE_FROM_WIRE = {
  BUG: "bug",
  TASK: "task",
  FEATURE: "feature"
} as const satisfies Record<Wire["IssueType"], IssueType>;

const PRIORITY_FROM_WIRE = {
  NONE: "none",
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent"
} as const satisfies Record<Wire["IssuePriority"], IssuePriority>;

function invert<K extends string, V extends string>(map: Record<K, V>): Record<V, K> {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k])) as Record<V, K>;
}

export const statusToWire = invert(STATUS_FROM_WIRE);
export const typeToWire = invert(TYPE_FROM_WIRE);
export const priorityToWire = invert(PRIORITY_FROM_WIRE);

export function toIssue(raw: Wire["Issue"]): Issue {
  return {
    id: raw.issue_id,
    number: raw.issue_number,
    projectId: raw.project_id,
    title: raw.title,
    body: raw.body_markdown,
    status: STATUS_FROM_WIRE[raw.status],
    type: TYPE_FROM_WIRE[raw.issue_type],
    priority: PRIORITY_FROM_WIRE[raw.priority],
    assigneeId: raw.assignee_person_id,
    reporterId: raw.reporter_person_id,
    createdAt: new Date(raw.created_at),
    updatedAt: new Date(raw.updated_at)
  };
}
