import type { paths } from "#domain/api-client";
import { createEndpoints } from "#platform/data";

import { toProject } from "./project.model.ts";

const api = createEndpoints<paths>()({
  "/projects": (raw) => raw.results.map(toProject),
  "/projects/{project_id}": toProject
});

export const projectsQuery = () => api.get("/projects");

export const projectQuery = (projectId: string) =>
  api.get("/projects/{project_id}", { path: { project_id: projectId } });
