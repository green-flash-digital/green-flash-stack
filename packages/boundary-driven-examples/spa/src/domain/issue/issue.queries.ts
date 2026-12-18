import type { paths } from "#domain/api-client";
import { createEndpoints } from "#platform/data";

import {
  priorityToWire,
  statusToWire,
  toIssue,
  typeToWire,
  type Issue,
  type IssuePriority,
  type IssueStatus,
  type IssueType
} from "./issue.model.ts";

const api = createEndpoints<paths>()({
  "/issues": (raw) => raw.results.map(toIssue),
  "/issues/{issue_id}": toIssue
});

export type IssueFilters = {
  projectId?: string;
  assigneeId?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
};

/** Issues matching every filter, most recently updated first. */
export const issuesQuery = (filters: IssueFilters = {}) =>
  api.get("/issues", {
    query: {
      project_id: filters.projectId,
      assignee_person_id: filters.assigneeId,
      status: filters.status && statusToWire[filters.status],
      priority: filters.priority && priorityToWire[filters.priority]
    }
  });

export const issueQuery = (issueId: string) =>
  api.get("/issues/{issue_id}", { path: { issue_id: issueId } });

/** Everything an issue change can make stale: lists, counts and search. */
const AFFECTED_BY_ISSUE_CHANGES = [
  "/issues",
  "/issues/{issue_id}",
  "/projects",
  "/projects/{project_id}",
  "/search"
] as const;

export type IssueChanges = Partial<
  Pick<Issue, "title" | "body" | "status" | "type" | "priority" | "assigneeId">
>;

export const updateIssue = api.mutation({
  method: "patch",
  path: "/issues/{issue_id}",
  toRequest: ({ issueId, changes }: { issueId: string; changes: IssueChanges }) => ({
    path: { issue_id: issueId },
    body: {
      title: changes.title,
      body_markdown: changes.body,
      status: changes.status && statusToWire[changes.status],
      issue_type: changes.type && typeToWire[changes.type],
      priority: changes.priority && priorityToWire[changes.priority],
      assignee_person_id: changes.assigneeId
    }
  }),
  normalize: toIssue,
  invalidates: [...AFFECTED_BY_ISSUE_CHANGES]
});

export type NewIssue = {
  projectId: string;
  title: string;
  body?: string | null;
  type?: IssueType;
  priority?: IssuePriority;
  assigneeId?: string | null;
};

export const createIssue = api.mutation({
  method: "post",
  path: "/projects/{project_id}/issues",
  toRequest: (issue: NewIssue) => ({
    path: { project_id: issue.projectId },
    body: {
      title: issue.title,
      body_markdown: issue.body,
      issue_type: typeToWire[issue.type ?? "task"],
      priority: priorityToWire[issue.priority ?? "none"],
      assignee_person_id: issue.assigneeId
    }
  }),
  normalize: toIssue,
  invalidates: [...AFFECTED_BY_ISSUE_CHANGES]
});
