import { z } from "@hono/zod-openapi";

import { listEnvelope } from "../../platform/index.ts";

export const PersonSchema = z
  .object({
    person_id: z.string().openapi({ example: "per_ada" }),
    display_name: z.string().openapi({ example: "Ada Kim" }),
    email_address: z.email(),
    job_title: z.string().nullable(),
    avatar_hue: z.number().int().min(0).max(360),
    created_at: z.iso.datetime()
  })
  .openapi("Person");

export const PersonListSchema = listEnvelope(PersonSchema, "PersonList");
