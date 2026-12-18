import { eq, or, sql } from "drizzle-orm";

import { people, type Database } from "../../db/index.ts";

export const listPeople = (db: Database) => db.select().from(people).orderBy(people.display_name);

export const findPerson = (db: Database, personId: string) =>
  db.select().from(people).where(eq(people.person_id, personId)).get();

export const searchPeople = (db: Database, pattern: string) =>
  db
    .select()
    .from(people)
    .where(
      or(
        sql`${people.display_name} like ${pattern} escape '\\'`,
        sql`${people.email_address} like ${pattern} escape '\\'`
      )
    )
    .limit(10);
