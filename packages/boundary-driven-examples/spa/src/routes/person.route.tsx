import { useParams, type LoaderFunctionArgs } from "react-router";

import { issuesQuery } from "#domain/issue";
import { peopleQuery } from "#domain/person";
import { IssueList } from "#features/issue-list";
import { PersonHeader } from "#features/person";
import { prefetch } from "#platform/data";
import { Page } from "#ui/page";

import { data } from "./data.ts";

export function personLoader({ params }: LoaderFunctionArgs) {
  const personId = params.personId!;
  void prefetch(data, peopleQuery());
  void prefetch(data, issuesQuery({ assigneeId: personId }));
  return null;
}

export function PersonRoute() {
  const personId = useParams().personId!;
  return (
    <Page>
      <PersonHeader personId={personId} />
      <IssueList filters={{ assigneeId: personId }} emptyTitle="Nothing assigned" />
    </Page>
  );
}
