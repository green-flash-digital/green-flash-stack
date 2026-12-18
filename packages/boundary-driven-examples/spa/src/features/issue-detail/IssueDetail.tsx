import { makeResponsive, makeSpace } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { issueQuery } from "#domain/issue";
import { IssueComments } from "#features/issue-comments";
import { useGet } from "#platform/data";
import { ErrorMessage, Loading } from "#ui/feedback";

import { IssueDetailDescription } from "./IssueDetailDescription.tsx";
import { IssueDetailHeader } from "./IssueDetailHeader.tsx";
import { IssueDetailSidebar } from "./IssueDetailSidebar.tsx";

const layoutCSS = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: ${makeSpace(24)};
  align-items: start;

  ${makeResponsive({ to: "laptop" })} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const mainCSS = css`
  display: grid;
  gap: ${makeSpace(24)};
`;

/**
 * One issue. Reading the JSX tells you the screen's structure: a header,
 * the description and the comments on the left, the editable fields on
 * the right.
 */
export function IssueDetail({ issueId }: { issueId: string }) {
  const { data: issue, isPending, error } = useGet(issueQuery(issueId));

  if (isPending) return <Loading label="Loading issue" />;
  if (error) {
    return (
      <ErrorMessage
        title={error.response.status === 404 ? "Issue not found" : "Couldn't load issue"}
      >
        {error.message}
      </ErrorMessage>
    );
  }

  return (
    <div className={mainCSS}>
      <IssueDetailHeader issue={issue} />
      <div className={layoutCSS}>
        <div className={mainCSS}>
          <IssueDetailDescription issue={issue} />
          <IssueComments issueId={issue.id} />
        </div>
        <IssueDetailSidebar issue={issue} />
      </div>
    </div>
  );
}
