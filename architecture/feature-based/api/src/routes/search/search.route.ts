import { createRoute, z } from "@hono/zod-openapi";

import { createRouter, errorResponses, json } from "../../platform/index.ts";
import { searchIssues } from "../issues/index.ts";
import { searchPeople } from "../people/index.ts";
import { searchProjects } from "../projects/index.ts";
import { SearchResultSchema } from "./search.schemas.ts";

/** `%` and `_` in the query are literal, not wildcards. */
const containsPattern = (q: string) => `%${q.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;

export const searchRoute = createRouter().openapi(
  createRoute({
    method: "get",
    path: "/search",
    tags: ["search"],
    summary: "Search issues, projects and people",
    description: "Case-insensitive for ASCII letters. Up to 10 of each.",
    request: { query: z.object({ q: z.string().min(1) }) },
    responses: { 200: json(SearchResultSchema, "Matches, up to 10 of each"), ...errorResponses }
  }),
  async (c) => {
    const pattern = containsPattern(c.req.valid("query").q);
    const [issues, projects, people] = await Promise.all([
      searchIssues(c.var.db, pattern),
      searchProjects(c.var.db, pattern),
      searchPeople(c.var.db, pattern)
    ]);
    return c.json({ issues, projects, people }, 200);
  }
);
