import { makeFontFamily, makeSemanticColor } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { issueKey, type Issue } from "#domain/issue";
import { projectsQuery, selectProject } from "#domain/project";
import { useGet } from "#platform/data";

const keyCSS = css`
  font-family: ${makeFontFamily("mono")};
  font-size: 0.92em;
  color: ${makeSemanticColor("text-muted")};
  white-space: nowrap;
`;

/** "WEB-142". The project key comes from the cached project list. */
export function IssueKey({ issue }: { issue: Pick<Issue, "number" | "projectId"> }) {
  const { data: project } = useGet(projectsQuery(), { select: selectProject(issue.projectId) });
  return <span className={keyCSS}>{issueKey(issue, project?.key)}</span>;
}
