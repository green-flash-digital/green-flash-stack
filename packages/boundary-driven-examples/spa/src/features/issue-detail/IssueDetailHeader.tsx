import { makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import type { Issue } from "#domain/issue";
import { projectsQuery, selectProject } from "#domain/project";
import { IssueKey, IssueStatusBadge, IssueTypeBadge } from "#features/issue-attributes";
import { useGet } from "#platform/data";
import { Link } from "#platform/navigation";

const headerCSS = css`
  display: grid;
  gap: ${makeSpace(8)};
`;

const crumbsCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};
  ${makeText("label")};
  color: ${makeSemanticColor("text-muted")};

  & a {
    color: inherit;
    text-decoration: none;
  }
  & a:hover {
    color: ${makeSemanticColor("interactive")};
  }
`;

const titleCSS = css`
  ${makeText("title")};
`;

const badgesCSS = css`
  display: flex;
  gap: ${makeSpace(8)};
`;

export function IssueDetailHeader({ issue }: { issue: Issue }) {
  const { data: project } = useGet(projectsQuery(), { select: selectProject(issue.projectId) });
  return (
    <header className={headerCSS}>
      <nav className={crumbsCSS} aria-label="Breadcrumb">
        <Link to="project" params={{ projectId: issue.projectId }}>
          {project?.name ?? "Project"}
        </Link>
        <span aria-hidden>/</span>
        <IssueKey issue={issue} />
      </nav>
      <h1 className={titleCSS}>{issue.title}</h1>
      <div className={badgesCSS}>
        <IssueStatusBadge status={issue.status} />
        <IssueTypeBadge type={issue.type} />
      </div>
    </header>
  );
}
