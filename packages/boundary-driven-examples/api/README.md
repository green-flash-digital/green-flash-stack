# @boundary-driven/api

The issue-tracker backend for the Boundary-Driven Architecture showcase apps: a Hono Worker on Cloudflare D1, queried with Drizzle. It's the only Worker with the database binding. The apps reach the data over HTTP and never import this package.

```sh
yarn db:setup   # apply migrations to local D1, then load the seed data
yarn dev        # http://localhost:4100
yarn db:seed    # reset local data to the seed
yarn build      # regenerate openapi.json from the route definitions
```

- **Latency** - every response waits `LATENCY_MS` (300 in `wrangler.jsonc`), so loading states and request waterfalls are visible.
- **Data** - local D1 lives in `.wrangler/`. `yarn db:seed` deletes every row and reloads the deterministic seed from `scripts/seed-data.ts`.
- **Errors** - every failure, including malformed JSON, is an `ErrorResponse` from `@green-flash/http-errors`. Validation errors carry `fieldErrors` keyed by wire field names.
- **Auth** - Better Auth, served under `/auth/*`. Every seeded person can sign in with their email and `password1234` (for example `ada@example.com`). Reads are public, while `/me` and every write need a session. Copy `.dev.vars.example` to `.dev.vars` and set `BETTER_AUTH_SECRET` before the first `yarn dev`.
- **Bruno** - `bruno/` is a collection with a `local` environment and one request per endpoint, plus error cases. It signs in first, runs every endpoint, then signs out and checks the 401s. Open the folder in Bruno, or run `bru run --env local -r` from inside it after `yarn db:seed`.

## Layout

```
src/
  index.ts        Worker entry
  app.ts          root app: middleware, error handler, mounts every sub app, /openapi.json
  enums.ts        enum values shared by the tables and the wire schemas
  db/             Drizzle tables (app + generated Better Auth) and the client factory
  platform/       HTTP plumbing every sub app shares: router factory, error shape, OpenAPI helpers, middleware
  routes/<name>/  one sub app per resource
    <name>.route.ts     the sub app
    <name>.schemas.ts   its request and response schemas
    <name>.queries.ts   its Drizzle queries
    index.ts            the public API other sub apps may import
```

A sub app imports another only through its `index.ts`. Search, for example, uses `IssueSchema` and `searchIssues` from `routes/issues`.

## Database changes

1. Edit `src/db/schema.ts`.
2. `yarn db:generate` writes a SQL migration to `migrations/`.
3. `yarn db:migrate` applies it locally. Remote D1 is a separate apply with `--remote`.

Better Auth's tables live in `src/db/auth-schema.ts` and come from `yarn auth:generate`. Regenerate them after upgrading Better Auth or adding a plugin, then run `yarn db:generate` as usual.

## The wire format is not the app's model

The responses are shaped like a typical backend on purpose: `snake_case` fields, `SCREAMING_CASE` enums, ISO date strings, ids instead of nested objects, and `{ results, total_count }` envelopes. Each app's `domain/` layer translates this once, so features never see it.

## Endpoints

| Method | Path                          | Sub app  | What it does                                            |
| ------ | ----------------------------- | -------- | ------------------------------------------------------- |
| \*     | `/auth/*`                     | auth     | Better Auth: sign up, sign in, sign out, get session    |
| GET    | `/me`                         | people   | The signed-in person (401 when signed out)              |
| GET    | `/people`, `/people/{id}`     | people   | People                                                  |
| GET    | `/projects`, `/projects/{id}` | projects | Projects, with an open-issue count                      |
| GET    | `/issues`                     | issues   | Issues, filtered by project, assignee, status, priority |
| POST   | `/projects/{id}/issues`       | issues   | Create an issue (signed in)                             |
| GET    | `/issues/{id}`                | issues   | One issue                                               |
| PATCH  | `/issues/{id}`                | issues   | Update an issue (signed in)                             |
| GET    | `/issues/{id}/comments`       | comments | An issue's comments                                     |
| POST   | `/issues/{id}/comments`       | comments | Comment on an issue (signed in)                         |
| GET    | `/search?q=`                  | search   | Issues, projects and people matching `q`                |

The full contract is [openapi.json](./openapi.json), served live at `/openapi.json`.
