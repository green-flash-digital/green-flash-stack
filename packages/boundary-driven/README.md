# boundary-driven

The CLI for Boundary-Driven Architecture: every dependency crosses a boundary, and every boundary has exactly one door.

## Create an app

```sh
npx boundary-driven create my-app
```

This scaffolds a Vite + React app with all six layers (`routes`, `features`, `domain`, `platform`, `ui`, `shared`). Each layer has one example unit, and an `npm run check` script runs the architecture check.

## Check an app

```sh
npx boundary-driven check
```

The check reads every file under `src/` and exits non-zero when an import breaks a rule. Use `--cwd <dir>` to check an app in another folder.

### Rules

- **unit-barrel** - a unit without an `index.ts`
- **nested-barrel** - an `index.ts` anywhere but a unit's root
- **barrel-only** - an import that reaches past a unit's barrel
- **unknown-import** - a `#` import that doesn't name a layer and a unit
- **no-relative-escape** - a relative import that leaves its unit
- **layer-direction** - an import that goes up a layer, or `domain/` using anything in `platform/` other than the data engine
- **plain-ts** - a `.tsx` file in `domain/` or `shared/`
- **no-wire-types** - a feature importing the wire types
- **feature-exports** - a feature barrel exporting something that isn't a component, or using `export *`
- **restricted-package** - a package imported from a layer that isn't allowed to use it
- **restricted-import** - a `#` alias that isn't a unit, imported from a layer that isn't allowed to use it
- **no-cycles** - two units that import each other, directly or not

### Configuration

The check works without a config file. To change the defaults, add `boundary-driven.config.ts` next to `src/`:

```ts
import { defineConfig } from "@boundary-driven/core";

export default defineConfig({
  src: "src",
  // The platform/ unit that domain/ may import.
  dataEngine: "data",
  // The domain/ unit holding the backend's types, which features never import. `false` if there is none.
  wireTypes: "api-client",
  // Added to the built-in rules, which keep React out of domain/ and shared/ and the router inside routes/.
  packages: [
    { match: /^@linaria\//, only: ["routes", "features", "ui"], why: "only components have styles" }
  ],
  // `#` imports that aren't units.
  aliases: [
    { prefix: "#tokens", only: ["routes", "features", "ui"], why: "design tokens are for styles" }
  ]
});
```

To run the check from code instead of the terminal, use [`@boundary-driven/core`](https://www.npmjs.com/package/@boundary-driven/core).
