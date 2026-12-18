import type { Term } from "./glossary.model.ts";

/**
 * Words the manifesto uses that need a sentence of context. The text links to
 * one as `[wire](term:wire)`, and a definition can link to others the same way.
 */
export const TERMS: Term[] = [
  {
    id: "wire",
    name: "wire",
    definition:
      'The exact shape a backend sends over the network: `snake_case` fields, `"IN_PROGRESS"` enums, dates as strings. It belongs to the backend, so only a [normalizer](term:normalizer) reads it.',
    example:
      '{ "issue_id": "iss_1", "status": "IN_PROGRESS", "updated_at": "2026-12-18T09:00:00Z" }'
  },
  {
    id: "normalizer",
    name: "normalizer",
    definition:
      "A function that turns one endpoint's [wire](term:wire) shape into the app's [model](term:model). There's one per endpoint, and it's the only code that knows field names like `issue_id`.",
    example: 'toIssue(raw) → { id: "iss_1", status: "in-progress", updatedAt: Date }'
  },
  {
    id: "model",
    name: "model",
    definition:
      "The app's own version of the data, named the way the app talks about it: `camelCase`, real `Date`s, lowercase enums. Features only ever see models, never the [wire](term:wire)."
  },
  {
    id: "third-party-api",
    name: "third-party API",
    definition:
      "An API you don't control, like maps, payments or search. Its [wire](term:wire) shape can change without warning, so its [normalizer](term:normalizer) validates the response at runtime before translating it."
  },
  {
    id: "barrel",
    name: "barrel",
    definition:
      "A unit's `index.ts`. It lists, by name, everything other units may import. Anything it doesn't export is private to the [unit](term:unit).",
    example: 'export { PersonChip } from "./PersonChip.tsx";'
  },
  {
    id: "unit",
    name: "unit",
    definition:
      "A folder inside a layer, like `features/person` or `shared/dates`, shaped like a package: a [barrel](term:barrel) for its public API, and private files behind it."
  },

  {
    id: "descriptor",
    name: "query descriptor",
    definition:
      "A plain object describing a request: endpoint, params and [normalizer](term:normalizer). It isn't the request itself, so loaders, features and tests can all hand the same one to the data engine.",
    example: "useGet(issueQuery(issueId))"
  },
  {
    id: "cache-key",
    name: "cache key",
    definition:
      'The name a response is stored under. Here it comes from the request itself (`["GET", "/issues/{issue_id}", params]`), so two features reading the same endpoint share one entry without coordinating.'
  },
  {
    id: "composition-root",
    name: "composition root",
    definition:
      "The one place the app is assembled: the router, providers, the data context, and the adapters `platform/` asks for. In this architecture that's `routes/`."
  },
  {
    id: "business-blind",
    name: "business-blind",
    definition:
      'Code that knows nothing about the product: searching it for "issue" or "project" finds nothing. `platform/`, `ui/` and `shared/` are business-blind, which is why they can move to the next app unchanged.'
  },
  {
    id: "anti-corruption-layer",
    name: "anti-corruption layer",
    definition:
      "A boundary that translates another system's model into yours, so its naming and quirks don't spread through your code. `domain/` is the front end's, with a [normalizer](term:normalizer) per endpoint."
  }
];
