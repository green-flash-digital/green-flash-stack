# {{name}}

A React app laid out with Boundary-Driven Architecture: every dependency crosses a boundary, and every boundary has exactly one door.

```
src/
  routes/     the composition root: the entry point, pages, and wiring
  features/   what the user sees and does; renders other features, never uses their hooks
  domain/     your models, and the only code that reads the backend's format
  platform/   business-blind plumbing: the data engine, navigation, modals
  ui/         presentational components with no knowledge of the business
  shared/     plain TypeScript helpers, usable from every layer
```

Imports only flow down that list. Every folder inside a layer is a unit with an `index.ts` barrel, and other code imports it by name (`#domain/greeting`), never by a path into it.

- `npm run dev` - start the dev server
- `npm run check` - check the architecture's rules
- `npm run typecheck` - check the types
