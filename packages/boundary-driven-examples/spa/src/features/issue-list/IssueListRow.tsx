import { makeResponsive, makeSemanticColor, makeSpace } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import type { Issue } from "#domain/issue";
import { IssueKey, IssuePriorityBadge, IssueStatusBadge } from "#features/issue-attributes";
import { PersonAvatar } from "#features/person";
import { Link } from "#platform/navigation";

const rowCSS = css`
  border-top: 1px solid ${makeSemanticColor("border")};

  &:first-child {
    border-top: 0;
  }
`;

const linkCSS = css`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: ${makeSpace(12)};
  padding: ${makeSpace(12)} ${makeSpace(16)};
  color: ${makeSemanticColor("text")};
  text-decoration: none;

  &:hover {
    background: ${makeSemanticColor("surface-sunken")};
  }

  ${makeResponsive({ to: "tablet" })} {
    grid-template-columns: minmax(0, 1fr) auto;
    & > :first-child,
    & > [data-priority] {
      display: none;
    }
  }
`;

const titleCSS = css`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const metaCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};
`;

const updated = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export function IssueListRow({ issue }: { issue: Issue }) {
  return (
    <li className={rowCSS}>
      <Link to="issue" params={{ issueId: issue.id }} className={linkCSS}>
        <IssueKey issue={issue} />
        <span className={titleCSS} title={`Updated ${updated.format(issue.updatedAt)}`}>
          {issue.title}
        </span>
        <span className={metaCSS} data-priority>
          <IssuePriorityBadge priority={issue.priority} />
        </span>
        <span className={metaCSS}>
          <IssueStatusBadge status={issue.status} />
          <PersonAvatar personId={issue.assigneeId} />
        </span>
      </Link>
    </li>
  );
}
