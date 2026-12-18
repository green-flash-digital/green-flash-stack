import {
  issuePriorityLabel,
  issueStatusLabel,
  issueTypeLabel,
  type IssuePriority,
  type IssueStatus,
  type IssueType
} from "#domain/issue";
import { Badge, type BadgeTone } from "#ui/badge";

const STATUS_TONE: Record<IssueStatus, BadgeTone> = {
  backlog: "neutral",
  todo: "neutral",
  "in-progress": "warning",
  "in-review": "accent",
  done: "success",
  canceled: "neutral"
};

const PRIORITY_TONE: Record<IssuePriority, BadgeTone> = {
  urgent: "danger",
  high: "warning",
  medium: "primary",
  low: "neutral",
  none: "neutral"
};

const TYPE_TONE: Record<IssueType, BadgeTone> = {
  bug: "danger",
  task: "neutral",
  feature: "primary"
};

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{issueStatusLabel(status)}</Badge>;
}

export function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  if (priority === "none") return null;
  return <Badge tone={PRIORITY_TONE[priority]}>{issuePriorityLabel(priority)}</Badge>;
}

export function IssueTypeBadge({ type }: { type: IssueType }) {
  return <Badge tone={TYPE_TONE[type]}>{issueTypeLabel(type)}</Badge>;
}
