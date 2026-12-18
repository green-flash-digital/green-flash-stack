import { projectQuery } from "#domain/project";
import { IssueCreateButton } from "#features/issue-create";
import { PersonChip } from "#features/person";
import { useGet } from "#platform/data";
import { ErrorMessage, Loading } from "#ui/feedback";
import { PageHeader } from "#ui/page";

/** The top of a project's page, with a button to file an issue in it. */
export function ProjectHeader({ projectId }: { projectId: string }) {
  const { data: project, isPending, error } = useGet(projectQuery(projectId));

  if (isPending) return <Loading label="Loading project" />;
  if (error) {
    return (
      <ErrorMessage
        title={error.response.status === 404 ? "Project not found" : "Couldn't load project"}
      >
        {error.message}
      </ErrorMessage>
    );
  }

  return (
    <PageHeader
      eyebrow={
        <>
          {project.key} · {project.openIssueCount} open · Lead:{" "}
          <PersonChip personId={project.leadId} />
        </>
      }
      title={project.name}
      description={project.description}
      actions={<IssueCreateButton projectId={project.id} />}
    />
  );
}
