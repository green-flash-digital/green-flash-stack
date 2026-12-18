import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";

import * as authSchema from "./auth-schema.ts";
import * as appSchema from "./schema.ts";

const schema = { ...appSchema, ...authSchema };

export * from "./auth-schema.ts";
export * from "./schema.ts";

export type Database = DrizzleD1Database<typeof schema>;

export const createDb = (d1: D1Database): Database => drizzle(d1, { schema });
