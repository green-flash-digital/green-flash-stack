# Front-end architecture

Most front-end codebases don't fall apart because of one bad decision. They fall apart because every screen fetches its own data in its own way, the backend's `snake_case` fields leak into a hundred components, a `utils/` folder becomes the place where things go when nobody knows where they go, and eventually two features import each other's hooks and nobody can change either one without breaking the other. At scale, "just get it done" turns into a codebase where renaming one field on the backend is a week of work.

**Boundary-Driven Architecture** is the fix this document describes. Every dependency crosses a boundary, and every boundary has exactly one door: a unit is entered only through its barrel, the backend's format only through a normalizer, the network only through the transport, the framework only through `routes/`, and imports only ever flow down.

This document describes how a React app is laid out, what each folder is allowed to know about, and why. The reference implementation is [`spa/`](../../boundary-driven-examples/spa), the issue tracker that talks to [`api/`](../../boundary-driven-examples/api).

> The backend has its own document, [backend.md](./backend.md). Both sides share the same ideas (package-shaped units, barrels, one-way imports, a business-blind `platform/`).

## The short version

- **Five layers, one direction** - `routes/` → `features/` → `domain/` → `platform/` → `ui/`. A layer imports the ones below it, never the ones above. Underneath all of them, `shared/` holds generic, pure helpers any layer can use.
- **Everything is a [unit](term:unit)** - a folder with an `index.ts` [barrel](term:barrel) that could be pulled out into its own package tomorrow.
- **Only `routes/` knows the framework** - the router, URLs and loaders live there, so the same features run in an SPA, a server-rendered app or a monorepo.
- **Features render features** - one feature can render another's components, but never use its hooks or state.
- **The [normalizer](term:normalizer) is the only reader of the [wire](term:wire)** - the backend's format is translated once, in `domain/`, and nothing above it ever sees it.
- **Every failure reaches the UI in one shape** - network, server and local validation errors all look the same to a form.
- **The rules are enforced** - `yarn check:architecture` fails the build on a violation.

## Layout

```
src/
  routes/       URLs, loaders, the router, and assembling the app
  features/     product units: issue-list, issue-detail, search...
  domain/       the app's model of the backend: endpoints, wire types, normalizers
  platform/     business-blind plumbing: data engine, navigation, modals
  ui/           design-system components with no knowledge of the app
  shared/       generic, pure helpers: dates, strings, assertions...
```

Units are imported by name through `package.json` `imports` (`#features/issue-list`, `#domain/issue`, `#shared/dates`), which resolve to the unit's `index.ts`. There is no other way in.

What each layer may import:

| From        | May import                                                  |
| ----------- | ----------------------------------------------------------- |
| `routes/`   | `features/`, `domain/`, `platform/`, `ui/`, `shared/`       |
| `features/` | other `features/`, `domain/`, `platform/`, `ui/`, `shared/` |
| `domain/`   | other `domain/`, `platform/data` only, `shared/`            |
| `platform/` | other `platform/`, `ui/`, `shared/`                         |
| `ui/`       | other `ui/`, `shared/`                                      |
| `shared/`   | other `shared/`                                             |

## Units

Every folder under `features/`, `domain/`, `platform/` and `ui/` is a unit, and units follow the same rules no matter which layer they're in.

- **The barrel is the public API** - `index.ts` lists exactly what other units may use, by name. `export *` isn't allowed, because it hides what's public.
- **No reaching past the barrel** - `#features/person/PersonChip` is an error. If something isn't exported, it's private, and that's the point.
- **No relative imports out of a unit** - `../issue-list/IssueRow` is an error. Relative paths are for files inside the same unit only.
- **Package-shaped** - a unit could become a package in a monorepo without changing a single import outside it. This is the test for whether something is really a unit or just a folder.
- **No cycles** - if two units import each other, one of them is doing the other's job.
- **No `utils/` or `lib/` grab bags** - every piece of code belongs to a unit whose name says what it's for. Generic helpers still have a home, in [`shared/`](#shared---generic-helpers), but as named units like `shared/dates`, never `shared/utils`.

```ts
// Avoid
import { PersonChip } from "#features/person/PersonChip";
import { IssueRow } from "../issue-list/IssueRow";
export * from "./PersonChip.tsx";
```

```ts
// Prefer
import { PersonChip } from "#features/person";

// features/person/index.ts
export { PersonChip } from "./PersonChip.tsx";
export { PersonAvatar, type PersonAvatarProps } from "./PersonAvatar.tsx";
```

## `routes/` - assembling the app

**Purpose** - turn URLs into screens, and build the app's long-lived pieces.

**Owns**

- the router and every route file
- loaders that start data requests before a screen renders
- the destinations (`destinations.ts`) - every URL the app has, by name
- the [composition root](term:composition-root) - the data context, providers, and the adapters that `platform/` asks for

**Never**

- holds product logic a feature could own
- is imported by anything

**Rules**

- **Only `routes/` imports the router** - `react-router` is a restricted package everywhere else. Features link with `<Link to="issue" params={{ issueId }}>` from `platform/navigation`, and `routes/` supplies the adapter that turns that into a URL. Swapping the router, or moving to a server-rendered framework, means rewriting `routes/` and nothing else.
- **URLs live in one file** - features refer to destinations by name. Changing `/issues/:issueId` to `/i/:issueId` is a one-line change in `destinations.ts`.
- **Loaders prefetch with the same descriptors features use** - `homeLoader` calls `prefetch(data, currentPersonQuery())`, and `MyIssues` calls `useGet(currentPersonQuery())`. They share a cache key, so the request starts before the screen renders and the screen picks it up without a waterfall.
- **Route files are thin** - a route renders a page layout and one or two features. If a route file grows logic, that logic is a feature that hasn't been named yet.

```tsx
// Avoid
import { Link } from "react-router";

<Link to={`/issues/${issue.id}`}>{issue.title}</Link>;
```

```tsx
// Prefer
import { Link } from "#platform/navigation";

<Link to="issue" params={{ issueId: issue.id }}>
  {issue.title}
</Link>;
```

## `features/` - product units

**Purpose** - the things a user would recognize: the issue list, the issue detail, the search box, the comment thread.

**Owns**

- components, and the hooks and state that serve them
- which data a screen needs, by calling `useGet` and `useMutate` with descriptors from `domain/`
- deriving view data from the model with `select`

**Never**

- imports the router or reads a URL
- calls `fetch` or sees a wire type
- uses another feature's hooks or state

**Rules**

- **Features render features, they don't use each other's hooks** - `issue-detail` renders `<PersonChip personId={issue.assigneeId} />` from `features/person`, but can't import `usePerson`. A feature's barrel exports components (and their prop types) and nothing else, which the architecture check enforces. The moment two features share hooks, they share state, and they can no longer change independently.
- **Data comes in by id, not by prop drilling** - `PersonChip` takes a `personId` and looks the person up itself. Every feature that renders it hits the same cached query, so there's no reason to pass whole objects around.
- **Derive with `select`, don't refetch** - the issue list's Open, Closed and All tabs are each a `select` over the same cached `issuesQuery`, so switching tabs never hits the network. Different features can do the same thing with the same query and get different views of one cache entry.
- **Framework-free means portable** - a feature that never touches the router or the URL runs the same in an SPA, in a server-rendered app, and in Storybook.

```tsx
// Avoid
import { usePerson } from "#features/person";

function IssueAssignee({ issue }: { issue: Issue }) {
  const { data: assignee } = usePerson(issue.assigneeId);
  return <span>{assignee?.name}</span>;
}
```

```tsx
// Prefer
import { PersonChip } from "#features/person";

function IssueAssignee({ issue }: { issue: Issue }) {
  return <PersonChip personId={issue.assigneeId} />;
}
```

Deriving instead of refetching:

```tsx
const { data: openIssues } = useGet(issuesQuery({ projectId }), {
  select: selectOpenIssues
});
```

### Inside a feature

A feature is a flat folder: a barrel, the main component named after the folder, the parts it's built from, and any non-component code it needs. Three from the issue tracker:

```
features/
  issue-detail/
    index.ts                    exports IssueDetail, and nothing else
    IssueDetail.tsx             the main component, named after the folder
    IssueDetailHeader.tsx       a part: <Feature><Part>
    IssueDetailDescription.tsx
    IssueDetailSidebar.tsx
  person/
    index.ts                    exports PersonAvatar, PersonChip, PersonHeader
    PersonAvatar.tsx
    PersonChip.tsx
    PersonHeader.tsx
    person.usePerson.ts         a hook, private to the feature
  issue-create/
    index.ts                    exports IssueCreateButton
    IssueCreateButton.tsx
    IssueCreateDialog.tsx
    issue-create.modal.ts       non-component code: <unit>.<role>.ts
```

The same pattern holds in every layer: `domain/issue/issue.queries.ts`, `platform/data/data.useGet.ts`.

### Naming files

- **Folders are kebab-case, named for what the user sees** - `issue-list`, `issue-comments`. Not `IssueList/`, and not `issues/`, which is a domain noun rather than a product unit.
- **Components are PascalCase and start with the feature's name** - `IssueList.tsx` is the main component, `IssueListRow.tsx` and `IssueListTabs.tsx` are its parts. The prefix makes every file findable by typing the feature's name, and says where a component lives before the file is opened.
- **One level of parts** - `<Feature><Part>`, never `<Feature><Part><Subpart>`. When a name grows a third word (`IssueListRowAssigneeTitle`), the part has parts of its own: keep them as unexported components inside the part's file, or admit the part has become a feature and give it a folder.
- **Everything else is `<unit>.<role>.ts`** - `person.usePerson.ts`, `issue-create.modal.ts`. Hooks are named after the hook. The lowercase prefix says "not a component" at a glance.
- **No grab-bag files** - no `utils.ts`, `helpers.ts`, `constants.ts`, or `issue-list.utils.ts`. Name the file for the one thing it does (`issue-list.groupByStatus.ts`). If it's generic, it belongs in a `shared/` unit; if it's about the model, it's a selector in `domain/`.
- **Name for what it is, not where it sits or which version it is** - `IssueDetailSidebar`, not `IssueDetailRight`. No `Ext`, `New`, `2`, `Wrapper` or abbreviations: `IssueListExt` says nothing about what it adds.
- **Flat, no type folders** - no `components/`, `hooks/` or `utils/` inside a feature. A feature with enough files to want subfolders is usually two features.
- **`index.ts` is only a barrel** - re-exports, no code, and never `index.tsx`.

```
// Avoid
features/
  issue-list/
    index.tsx
    components/
      Row.tsx
      IssueListExt.tsx
      IssueListRowAssigneeAvatarTitle.tsx
    hooks/
      useIssues.ts
    utils.ts
```

```
// Prefer
features/
  issue-list/
    index.ts
    IssueList.tsx
    IssueListRow.tsx
    IssueListTabs.tsx
    issue-list.groupByStatus.ts
```

## `domain/` - the app's model of the backend

**Purpose** - be the [anti-corruption layer](term:anti-corruption-layer). The backend's format is translated here, once, into the shape the app wants to work with.

**Owns**

- the wire types - what the backend actually sends
- normalizers - one per endpoint, from wire to model
- adapters for [third-party APIs](term:third-party-api) - validate the response, then normalize it into the same models
- [models](term:model) - `Issue`, `Project`, `Person`, in the app's own terms (`camelCase`, `Date`s, lowercase enums)
- [query descriptors](term:descriptor) (`issueQuery(id)`) and mutations (`updateIssue`)
- selectors - small pure functions over the model (`selectOpenIssues`)

**Never**

- renders anything (no `.tsx`)
- imports React
- imports anything from `platform/` except the data engine

**Rules**

- **The normalizer is the only reader of the wire** - `toIssue(wire)` is the one place `updated_at`, `IN_PROGRESS` or `issue_type` appears. When the backend renames a field, one file changes. If a feature ever reads a `snake_case` field, the translation has leaked and the next rename becomes a find-and-replace exercise across the whole app.
- **One normalizer per endpoint** - `createEndpoints` throws if an endpoint is registered twice. Two normalizers for one endpoint would put two different shapes under the same cache key.
- **Types for backends you own, runtime validation for those you don't** - responses from your own backend are trusted at runtime and covered by contract tests and spec diffs. Mirroring every response in a zod schema doubles the maintenance and catches nothing the spec diff doesn't. A third-party API (maps, payments, search) is different: nobody tells you when it changes, so its normalizer validates the response before translating it, and a failed check is just another error in the standard shape.
- **Mutations own the full round trip** - `updateIssue` turns the app's `IssueChanges` into the wire body (`assigneeId` → `assignee_person_id`), normalizes the response, and lists what it makes stale. It should also map the backend's field error keys back to the model's names, so a form gets `fieldErrors.assigneeId` and never `assignee_person_id`.
- **Plain TypeScript** - descriptors are plain data, so they work in a loader, a test, a server render or a script, with or without React.
- **The wire types can come from anywhere** - hand-written types are the baseline, because the backend might be Python. Generating them from an OpenAPI spec, or using Hono RPC when both sides are TypeScript, replaces the hand-written types and nothing else in this layer.

```tsx
// Avoid
function IssueMeta({ issue }: { issue: IssueWire }) {
  if (issue.status !== "IN_PROGRESS") return null;
  return (
    <Badge>
      {issue.issue_type} · {new Date(issue.updated_at).toLocaleDateString()}
    </Badge>
  );
}
```

```ts
// Prefer
// domain/issue/issue.model.ts - the only file that knows the wire
export function toIssue(raw: Wire["Issue"]): Issue {
  return {
    id: raw.issue_id,
    title: raw.title,
    status: STATUS_FROM_WIRE[raw.status], // "IN_PROGRESS" → "in-progress"
    type: TYPE_FROM_WIRE[raw.issue_type],
    assigneeId: raw.assignee_person_id,
    createdAt: new Date(raw.created_at)
  };
}

// domain/issue/issue.queries.ts - one normalizer per endpoint
const api = createEndpoints<paths>()({
  "/issues": (raw) => raw.results.map(toIssue),
  "/issues/{issue_id}": toIssue
});

export const issueQuery = (issueId: string) =>
  api.get("/issues/{issue_id}", { path: { issue_id: issueId } });
```

A mutation owns both directions:

```ts
export const updateIssue = api.mutation({
  method: "patch",
  path: "/issues/{issue_id}",
  toRequest: ({ issueId, changes }: { issueId: string; changes: IssueChanges }) => ({
    path: { issue_id: issueId },
    body: { title: changes.title, assignee_person_id: changes.assigneeId }
  }),
  normalize: toIssue,
  invalidates: ["/issues", "/issues/{issue_id}", "/search"]
});
```

## `platform/` - business-blind plumbing

**Purpose** - turn the outside world (the network, the browser, the framework, vendors) into capabilities the app can use, without knowing anything about issues or projects.

**Owns**

- the data engine - transport, cache, request-derived cache keys, `useGet`, `useMutate`, `prefetch`
- navigation - typed destinations, `<Link>`, `useNavigate`, and a slot for the router adapter
- modals and other overlays
- wrappers around browser APIs and vendor SDKs (analytics, flags, error reporting)

**Never**

- names a domain noun or an endpoint
- imports `domain/`, `features/` or `routes/`
- imports the router

**Rules**

- **[Business-blind](term:business-blind)** - searching `platform/` for "issue" returns nothing. This is the folder that gets copied into the next app on day one, and one `if (path.startsWith("/issues"))` ends that.
- **The API client is two halves** - what usually ships as one object is split. The transport (base URL, credentials, timeouts, the error shape) is generic and lives here. The endpoint definitions (paths, wire types, normalizers) are specific to a backend and live in `domain/`.
- **One error shape** - every failure leaves the transport as an `ApiRequestError` carrying an `ErrorResponse`: network down, timeout, 4xx, 5xx, a body that isn't JSON. Consumers handle one case, and a form renders a server error exactly like its own local validation.
- **[Cache keys](term:cache-key) come from the request** - a query's key is `["GET", template, params]`, never a hand-picked string. Two features reading the same endpoint share an entry without coordinating, mutations invalidate by template prefix, and nobody maintains a key registry.
- **The framework comes in through adapters** - `platform/` defines what it needs (a navigation adapter) and `routes/` provides it. The SPA and a server-rendered app share the same `platform/`.
- **Capabilities, not vendors** - a vendor SDK is imported in one `platform/` file, behind an interface the app owns. Switching analytics providers touches that file and nothing else.

```ts
// Avoid
const data = await fetch(`/api/issues/${id}`).then((r) => r.json());
useQuery({ queryKey: ["issue", id], queryFn: () => getIssue(id) });
```

```ts
// Prefer
// the key is derived from the request: ["GET", "/issues/{issue_id}", { issue_id }]
const { data: issue, error } = useGet(issueQuery(issueId));

// error is always an ApiRequestError carrying the one ErrorResponse shape
if (error) return <ErrorState message={error.response.message} />;
```

## `ui/` - the design system

**Purpose** - presentation with no knowledge of the app: buttons, fields, badges, cards, page layout.

**Owns**

- components built on the design system's tokens
- global styles

**Never**

- imports anything outside `ui/`
- fetches data or knows a domain type

**Rules**

- **Props in, markup out** - `<Avatar name="Ada Kim" hue={262} />`, never `<Avatar personId="per_ada" />`. The moment a `ui/` component knows about a person, it belongs in `features/person`.
- **Styles live here and in features** - `domain/` and `platform/` have no styles. Linaria is a restricted package for those layers.

```tsx
// Avoid
// ui/avatar/Avatar.tsx
export function Avatar({ personId }: { personId: string }) {
  const { data: person } = usePerson(personId);
  return <span>{person?.initials}</span>;
}
```

```tsx
// Prefer
// ui/avatar/Avatar.tsx
export function Avatar({ name, hue }: { name: string; hue: number }) {
  return <span style={{ "--hue": hue }}>{initials(name)}</span>;
}

// features/person/PersonAvatar.tsx
const { data: person } = usePerson(personId);
return person ? <Avatar name={person.name} hue={person.avatarHue} /> : null;
```

## `shared/` - generic helpers

Some code really is generic: formatting a date or a byte count, `invariant()`, a debounce, a type helper. Forcing it into `domain/` or `platform/` puts it in the wrong place, and leaving it out means every feature writes its own. A `utils/` folder solves that and then becomes the problem, because nothing stops anything from going in, and after a year half the app depends on a junk drawer. `shared/` is the same idea with the rules every other layer already follows.

**Purpose** - pure, generic helpers that any layer can use.

**Owns**

- named units: `shared/dates`, `shared/strings`, `shared/assert`, etc...
- functions and types with no knowledge of the app

**Never**

- imports anything outside `shared/`
- imports React or any framework
- names a domain noun
- holds state or causes side effects

**Rules**

- **Named units, not a bag of files** - every folder in `shared/` is a unit with a barrel, and its name says what's in it. `#shared/dates` is fine and `#shared/utils` is the thing this layer exists to prevent. If a unit can't be named without saying "misc" or "helpers", its contents belong somewhere else.
- **Plain TypeScript** - no React, so `domain/` can use it like everything else can. A generic React hook (like a debounced value) goes in `platform/`, which already has React.
- **Business-blind, like `platform/`** - searching `shared/` for "issue" returns nothing. A function that mentions an issue or a person belongs in `domain/`.
- **Pure** - no state, no network, no browser APIs. That's the line between `shared/` and `platform/`: `platform/` connects the app to the outside world, `shared/` just computes.
- **It graduates to a package** - in a monorepo, a `shared/` unit that a second app needs becomes a package (like `@green-flash/ts-utils`). Being package-shaped already, that's a move and not a rewrite.

```ts
// Avoid
// shared/utils/index.ts
export const daysSince = (d: Date) => Math.floor((Date.now() - d.getTime()) / 86_400_000);
export const isStale = (issue: Issue) => daysSince(issue.updatedAt) > 30;
export const useDebounce = (value: string) => {
  /* ... */
};
```

```ts
// Prefer
// shared/dates/index.ts - generic, pure, named
export const daysSince = (d: Date) => Math.floor((Date.now() - d.getTime()) / 86_400_000);

// domain/issue/issue.selectors.ts - it knows what an issue is
import { daysSince } from "#shared/dates";
export const isStale = (issue: Issue) => daysSince(issue.updatedAt) > 30;

// platform/timing/index.ts - it's a React hook
export function useDebouncedValue<T>(value: T, ms: number) {
  /* ... */
}
```

## A read, end to end

1. A loader in `routes/` calls `prefetch(data, issueQuery(id))`, so the request starts before anything renders.
2. `issueQuery` (in `domain/`) returns a plain descriptor: a cache key and a fetch function.
3. `platform/` checks the cache by key. On a miss, the transport sends `GET /issues/iss_web_104`.
4. The backend answers with wire JSON (`snake_case`, `SCREAMING_CASE` enums, ISO strings).
5. The normalizer `toIssue` turns it into an `Issue`, and the cache stores the model, never the wire.
6. `IssueDetail` calls `useGet(issueQuery(id))`, finds the entry already in the cache, and renders.
7. If step 3 or 4 fails, the transport throws one `ApiRequestError`, and the feature renders it like any other error.

## Enforcement

`boundary-driven check` (from the [`boundary-driven`](https://www.npmjs.com/package/boundary-driven) package, configured by `boundary-driven.config.ts`) fails on any of these:

- **unit-barrel** - a unit without an `index.ts`
- **nested-barrel** - an `index.ts` anywhere but a unit's root
- **barrel-only** - an import that reaches past a unit's barrel
- **unknown-import** - a `#` import that doesn't name a layer and a unit
- **no-relative-escape** - a relative import that leaves its unit
- **layer-direction** - an import that goes up a layer, or `domain/` using anything in `platform/` other than the data engine
- **plain-ts** - a `.tsx` file in `domain/` or `shared/`
- **no-wire-types** - a feature importing the wire types
- **feature-exports** - a feature barrel exporting something that isn't a component, or using `export *`
- **restricted-package** - `react-router` outside `routes/` or React in `domain/` or `shared/` (both built in), plus the rules each app adds: styles in `domain/`, `platform/` or `shared/`, or any import of the backend package
- **restricted-import** - a `#` alias that isn't a unit (design tokens, raw content) imported from a layer the config doesn't allow
- **no-cycles** - two units that import each other, directly or not

`npx boundary-driven create my-app` scaffolds a new app with every layer, one example unit in each, and the check already wired up.

## Variants

The layers are the same in every kind of app. What changes is mostly `routes/`.

- **Single-page app** - `routes/` builds one data context for the page's lifetime, and Vite proxies `/api` to the backend in development.
- **Server-rendered** - `routes/` builds a data context per request, loaders run on the server, and the cache is serialized into the page and picked up on the client. Anything in `platform/` that holds state has to be created per request, not at import time.
- **Monorepo** - `domain/` (with its wire types) can become a package shared by several apps that talk to the same backend. Features stay in each app.
