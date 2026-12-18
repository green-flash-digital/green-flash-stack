import type { paths } from "#domain/api-client";
import { toIssue, type Issue } from "#domain/issue";
import { toPerson, type Person } from "#domain/person";
import { toProject, type Project } from "#domain/project";
import { createEndpoints } from "#platform/data";

export type SearchResults = {
  issues: Issue[];
  projects: Project[];
  people: Person[];
};

const api = createEndpoints<paths>()({
  "/search": (raw): SearchResults => ({
    issues: raw.issues.map(toIssue),
    projects: raw.projects.map(toProject),
    people: raw.people.map(toPerson)
  })
});

/** Up to 10 issues, projects and people matching `term`. */
export const searchQuery = (term: string) => api.get("/search", { query: { q: term } });

export const isSearchEmpty = (results: SearchResults) =>
  results.issues.length + results.projects.length + results.people.length === 0;
