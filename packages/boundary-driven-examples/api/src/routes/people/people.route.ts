import { createRoute, z } from "@hono/zod-openapi";

import {
  createRouter,
  envelope,
  ErrorResponseSchema,
  errorResponses,
  findOr404,
  json,
  requireUserId
} from "../../platform/index.ts";
import { findPerson, listPeople } from "./people.queries.ts";
import { PersonListSchema, PersonSchema } from "./people.schemas.ts";

export const peopleRoute = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/me",
      tags: ["people"],
      summary: "The signed-in person",
      responses: {
        200: json(PersonSchema, "The signed-in person"),
        401: json(ErrorResponseSchema, "Not signed in")
      }
    }),
    async (c) => c.json(findOr404(await findPerson(c.var.db, requireUserId(c)), "Person"), 200)
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/people",
      tags: ["people"],
      summary: "List people",
      responses: { 200: json(PersonListSchema, "People") }
    }),
    async (c) => c.json(envelope(await listPeople(c.var.db)), 200)
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/people/{person_id}",
      tags: ["people"],
      summary: "Get a person",
      request: { params: z.object({ person_id: z.string() }) },
      responses: { 200: json(PersonSchema, "A person"), ...errorResponses }
    }),
    async (c) => {
      const { person_id } = c.req.valid("param");
      return c.json(findOr404(await findPerson(c.var.db, person_id), `Person '${person_id}'`), 200);
    }
  );
