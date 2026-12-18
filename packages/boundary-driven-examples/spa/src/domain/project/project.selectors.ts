import type { Project } from "./project.model.ts";

/** For `select`: pick one project out of the project list. */
export const selectProject =
  (projectId: string | undefined) =>
  (projects: Project[]): Project | undefined =>
    projects.find((p) => p.id === projectId);
