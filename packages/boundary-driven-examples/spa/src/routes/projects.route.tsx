import { projectsQuery } from "#domain/project";
import { IssueCreateButton } from "#features/issue-create";
import { ProjectList } from "#features/project-list";
import { prefetch } from "#platform/data";
import { Page, PageHeader } from "#ui/page";

import { data } from "./data.ts";

export function projectsLoader() {
  void prefetch(data, projectsQuery());
  return null;
}

export function ProjectsRoute() {
  return (
    <Page>
      <PageHeader title="Projects" actions={<IssueCreateButton />} />
      <ProjectList />
    </Page>
  );
}
