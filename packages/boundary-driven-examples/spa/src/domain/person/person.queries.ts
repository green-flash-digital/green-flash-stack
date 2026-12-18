import type { paths } from "#domain/api-client";
import { createEndpoints } from "#platform/data";

import { toPerson } from "./person.model.ts";

const api = createEndpoints<paths>()({
  "/me": toPerson,
  "/people": (raw) => raw.results.map(toPerson),
  "/people/{person_id}": toPerson
});

/** The signed-in person. */
export const currentPersonQuery = () => api.get("/me");

export const peopleQuery = () => api.get("/people");

export const personQuery = (personId: string) =>
  api.get("/people/{person_id}", { path: { person_id: personId } });
