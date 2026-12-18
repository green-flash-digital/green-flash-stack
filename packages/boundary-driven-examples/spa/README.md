# @boundary-driven/spa

An issue tracker built as a single-page app with Boundary-Driven Architecture. It's the "simple single repo" variant: everything the app needs lives in `src/`, and the backend is reached over HTTP only.

```sh
yarn workspace @boundary-driven/api dev   # the backend, http://localhost:4100
yarn workspace @boundary-driven/spa dev   # this app,   http://localhost:5173
```

```sh
yarn typecheck            # tsc
yarn check:architecture   # the rules below
yarn generate:api         # regenerate backend types from ../api/openapi.json
```

## Layout

```txt
src/
  routes/     the only code that knows React Router: URLs, params, cache warming
  features/   what a user would name: issue-list, issue-detail, search, ...
  domain/     the app's model: types, normalizers, query descriptors, selectors
  platform/   cross-cutting engines: data, navigation, modal
  ui/         context-free atoms: button, field, badge, avatar, card, ...
  shared/     generic, pure helpers any layer can use (none needed yet)
```

Every folder inside `features/`, `domain/`, `platform/`, `ui/` and `shared/` is a **unit**: one `index.ts` public API, nothing reachable past it. Units import each other by name through `package.json` `imports`:

```ts
import { IssueList } from "#features/issue-list"; // resolves to src/features/issue-list/index.ts
```

`#features/issue-list/IssueListRow` has nowhere to resolve to, so the barrel is the only way in.

## Rules

`yarn check:architecture` fails on any of these.

| Rule                 | What it means                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `unit-barrel`        | Every unit has an `index.ts`                                                                                                                                             |
| `nested-barrel`      | Barrels exist only at a unit's root                                                                                                                                      |
| `barrel-only`        | Other units are imported by name, never by a path past their barrel                                                                                                      |
| `no-relative-escape` | A relative import never leaves its unit                                                                                                                                  |
| `layer-direction`    | `routes → features → domain → platform → ui`, all may import `shared/`; features may import features; domain uses `platform/data` only; `shared/` imports only `shared/` |
| `plain-ts`           | No `.tsx` files in `domain/` or `shared/`                                                                                                                                |
| `feature-exports`    | Feature barrels export components only: features render each other, never use each other's hooks                                                                         |
| `no-wire-types`      | Features never import `#domain/api-client`; they see the domain model only                                                                                               |
| `restricted-package` | `react-router` only in `routes/`; no React in `domain/` or `shared/`; no styles in `domain/`, `platform/` or `shared/`                                                   |
| `no-cycles`          | No import cycles between units                                                                                                                                           |

## How data flows

1. **The backend's shape** - `domain/api-client` holds types generated from the backend's OpenAPI spec. The wire format is `snake_case`, `IN_PROGRESS`, `{ results, total_count }`.
2. **One normalizer per endpoint** - each domain unit registers its endpoints with a normalizer (`toIssue`). Registering an endpoint twice throws, so the cache can't hold two shapes under one key.
3. **Descriptors, not fetch calls** - `issueQuery(id)` returns plain data: a cache key built from the endpoint template and params, plus how to fetch it. It works with or without React.
4. **Features read, select, mutate** - `useGet(issueQuery(id), { select })`. Different `select`s share one request. `useMutate(updateIssue)` invalidates the templates the mutation declares.
5. **Routes warm the cache** - route loaders `prefetch` what the screen will need, in parallel, so nested features don't fetch in a waterfall.

## Navigation

Features link to destinations by name, never by URL:

```tsx
<Link to="issue" params={{ issueId }}>
  …
</Link>
```

`routes/destinations.ts` declares the destinations and maps them to URLs; `routes/root.route.tsx` adapts React Router to `platform/navigation`. Changing a URL, or the router, doesn't touch a feature.
