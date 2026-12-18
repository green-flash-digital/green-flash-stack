import {
  makeRadius,
  makeReset,
  makeSemanticColor,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { projectsQuery } from "#domain/project";
import { useGet } from "#platform/data";
import { Link } from "#platform/navigation";

const listCSS = css`
  ${makeReset("ul")};
  display: grid;
  gap: 2px;
`;

const linkCSS = css`
  ${makeText("label")};
  display: flex;
  justify-content: space-between;
  padding: ${makeSpace(8)} ${makeSpace(12)};
  border-radius: ${makeRadius("md")};
  color: ${makeSemanticColor("text-muted")};
  text-decoration: none;

  &:hover {
    color: ${makeSemanticColor("text")};
  }

  &[aria-current="page"] {
    background: ${makeSemanticColor("surface")};
    color: ${makeSemanticColor("text")};
    box-shadow: 0 0 0 1px ${makeSemanticColor("border")};
  }
`;

const countCSS = css`
  font-weight: 400;
  color: ${makeSemanticColor("text-muted")};
`;

const sectionCSS = css`
  ${makeText("caption")};
  margin: ${makeSpace(16)} 0 ${makeSpace(4)};
  padding: 0 ${makeSpace(12)};
  color: ${makeSemanticColor("text-muted")};
`;

export function AppShellNav() {
  const { data: projects = [] } = useGet(projectsQuery());
  return (
    <>
      <ul className={listCSS}>
        <li>
          <Link to="home" className={linkCSS}>
            My issues
          </Link>
        </li>
        <li>
          <Link to="projects" className={linkCSS}>
            All projects
          </Link>
        </li>
      </ul>
      <h2 className={sectionCSS}>Projects</h2>
      <ul className={listCSS}>
        {projects.map((project) => (
          <li key={project.id}>
            <Link to="project" params={{ projectId: project.id }} className={linkCSS}>
              {project.name}
              <span className={countCSS}>{project.openIssueCount}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
