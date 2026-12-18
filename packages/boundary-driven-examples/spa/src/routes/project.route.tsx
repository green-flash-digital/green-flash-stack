import { useParams, type LoaderFunctionArgs } from "react-router";

import { issuesQuery } from "#domain/issue";
import { projectQuery } from "#domain/project";
import { IssueList } from "#features/issue-list";
import { ProjectHeader } from "#features/project-header";
import { prefetch } from "#platform/data";
import { Page } from "#ui/page";

import { data } from "./data.ts";

export function projectLoader({ params }: LoaderFunctionArgs) {
  const projectId = params.projectId!;
  void prefetch(data, projectQuery(projectId));
  void prefetch(data, issuesQuery({ projectId }));
  return null;
}

/** Reads the URL, hands plain ids to features. */
export function ProjectRoute() {
  const projectId = useParams().projectId!;
  return (
    <Page>
      <ProjectHeader projectId={projectId} />
      <IssueList filters={{ projectId }} emptyTitle="No issues in this project" />
    </Page>
  );
}
