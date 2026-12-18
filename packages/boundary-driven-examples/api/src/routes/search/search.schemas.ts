import { z } from "@hono/zod-openapi";

import { IssueSchema } from "../issues/index.ts";
import { PersonSchema } from "../people/index.ts";
import { ProjectSchema } from "../projects/index.ts";

export const SearchResultSchema = z
  .object({
    issues: z.array(IssueSchema),
    projects: z.array(ProjectSchema),
    people: z.array(PersonSchema)
  })
  .openapi("SearchResult");
