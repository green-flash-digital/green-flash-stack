import { useState } from "react";

import { makeReset } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { issuesQuery, type IssueFilters } from "#domain/issue";
import { useGet } from "#platform/data";
import { Card } from "#ui/card";
import { EmptyState, ErrorMessage, Loading } from "#ui/feedback";

import { IssueListRow } from "./IssueListRow.tsx";
import { IssueListTabs, selectIssuesForTab, type IssueListTab } from "./IssueListTabs.tsx";

const listCSS = css`
  ${makeReset("ul")};
`;

export type IssueListProps = {
  /** Which issues to list. The status tabs filter further, on the client. */
  filters: Omit<IssueFilters, "status">;
  emptyTitle?: string;
  /** For lists that wait on something else, like the signed-in person. */
  shouldLoad?: boolean;
};

/**
 * Issues in one card with Open / Closed / All tabs. Switching tabs doesn't
 * refetch: each tab is a `select` over the same cached query.
 */
export function IssueList({
  filters,
  emptyTitle = "No issues here",
  shouldLoad = true
}: IssueListProps) {
  const [tab, setTab] = useState<IssueListTab>("open");
  const all = useGet(issuesQuery(filters), { shouldLoad });
  const visible = useGet(issuesQuery(filters), { select: selectIssuesForTab(tab), shouldLoad });

  return (
    <Card>
      <IssueListTabs value={tab} onChange={setTab} issues={all.data} />
      {visible.isPending ? (
        <Loading label="Loading issues" />
      ) : visible.error ? (
        <ErrorMessage title="Couldn't load issues">{visible.error.message}</ErrorMessage>
      ) : visible.data.length === 0 ? (
        <EmptyState title={emptyTitle} description="Nothing matches this view yet." />
      ) : (
        <ol className={listCSS}>
          {visible.data.map((issue) => (
            <IssueListRow key={issue.id} issue={issue} />
          ))}
        </ol>
      )}
    </Card>
  );
}
