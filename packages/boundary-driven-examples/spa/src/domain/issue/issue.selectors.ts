import type { Issue, IssuePriority, IssueStatus, IssueType } from "./issue.model.ts";

/** In workflow order, with the label the UI shows. */
export const ISSUE_STATUSES: readonly { value: IssueStatus; label: string }[] = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "in-review", label: "In review" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" }
];

export const ISSUE_PRIORITIES: readonly { value: IssuePriority; label: string }[] = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "none", label: "No priority" }
];

export const ISSUE_TYPES: readonly { value: IssueType; label: string }[] = [
  { value: "task", label: "Task" },
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" }
];

const label = <T extends string>(list: readonly { value: T; label: string }[], value: T) =>
  list.find((item) => item.value === value)?.label ?? value;

export const issueStatusLabel = (status: IssueStatus) => label(ISSUE_STATUSES, status);
export const issuePriorityLabel = (priority: IssuePriority) => label(ISSUE_PRIORITIES, priority);
export const issueTypeLabel = (type: IssueType) => label(ISSUE_TYPES, type);

/** Not done and not canceled. */
export const isIssueOpen = (issue: Pick<Issue, "status">) =>
  issue.status !== "done" && issue.status !== "canceled";

/** "WEB-142". The project key isn't on the issue, so the caller supplies it. */
export const issueKey = (issue: Pick<Issue, "number">, projectKey: string | undefined) =>
  projectKey ? `${projectKey}-${issue.number}` : `#${issue.number}`;

/** For `select`: open issues only. */
export const selectOpenIssues = (issues: Issue[]) => issues.filter(isIssueOpen);
