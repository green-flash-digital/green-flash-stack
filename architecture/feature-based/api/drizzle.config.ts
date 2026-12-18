import { defineConfig } from "drizzle-kit";

/**
 * drizzle-kit only generates SQL migrations here. Wrangler applies them
 * (`yarn db:migrate`), so local and remote D1 go through the same files.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: ["./src/db/schema.ts", "./src/db/auth-schema.ts"],
  out: "./migrations"
});
