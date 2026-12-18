import { useParams, type LoaderFunctionArgs } from "react-router";

import { commentsQuery } from "#domain/comment";
import { issueQuery } from "#domain/issue";
import { peopleQuery } from "#domain/person";
import { projectsQuery } from "#domain/project";
import { IssueDetail } from "#features/issue-detail";
import { prefetch } from "#platform/data";
import { Page } from "#ui/page";

import { data } from "./data.ts";

/**
 * Without this, the issue loads, then its comments and people load once it
 * renders: a waterfall. Prefetching starts all four at once.
 */
export function issueLoader({ params }: LoaderFunctionArgs) {
  const issueId = params.issueId!;
  void prefetch(data, issueQuery(issueId));
  void prefetch(data, commentsQuery(issueId));
  void prefetch(data, peopleQuery());
  void prefetch(data, projectsQuery());
  return null;
}

export function IssueRoute() {
  const issueId = useParams().issueId!;
  return (
    <Page>
      <IssueDetail issueId={issueId} />
    </Page>
  );
}
