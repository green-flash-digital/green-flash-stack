import {
  makeRadius,
  makeReset,
  makeSemanticColor,
  makeSpace,
  makeText,
  makeTransition
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { projectsQuery } from "#domain/project";
import { PersonChip } from "#features/person";
import { useGet } from "#platform/data";
import { Link } from "#platform/navigation";
import { EmptyState, ErrorMessage, Loading } from "#ui/feedback";

const gridCSS = css`
  ${makeReset("ul")};
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: ${makeSpace(16)};
`;

const cardCSS = css`
  position: relative;
  display: grid;
  gap: ${makeSpace(8)};
  align-content: start;
  height: 100%;
  padding: ${makeSpace(16)};
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("lg")};
  background: ${makeSemanticColor("surface")};
  transition: ${makeTransition("border-color", "fast", "standard")};

  &:hover {
    border-color: ${makeSemanticColor("interactive")};
  }
`;

const nameCSS = css`
  ${makeText("heading")};
  color: ${makeSemanticColor("text")};
  text-decoration: none;

  /* The whole card is the link's target. */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
  }
`;

const descriptionCSS = css`
  color: ${makeSemanticColor("text-muted")};
`;

const footerCSS = css`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: ${makeSpace(8)};
  ${makeText("caption")};
  color: ${makeSemanticColor("text-muted")};
`;

export function ProjectList() {
  const { data: projects, isPending, error } = useGet(projectsQuery());

  if (isPending) return <Loading label="Loading projects" />;
  if (error) return <ErrorMessage title="Couldn't load projects">{error.message}</ErrorMessage>;
  if (projects.length === 0) return <EmptyState title="No projects yet" />;

  return (
    <ul className={gridCSS}>
      {projects.map((project) => (
        <li key={project.id} className={cardCSS}>
          <Link to="project" params={{ projectId: project.id }} className={nameCSS}>
            {project.name}
          </Link>
          <p className={descriptionCSS}>{project.description ?? "No description."}</p>
          <div className={footerCSS}>
            <PersonChip personId={project.leadId} />
            <span>
              {project.key} · {project.openIssueCount} open
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
