---
title: Guides/Sharing/Publishing a Tokens Package
---

# Publishing a Tokens Package

Once more than one app needs the same design system, copying `tokens.json` between them is
the fastest way to end up with two design systems that drift apart. Instead, put `.keyline/` in
a package of its own and publish it. Apps install it and import utils from it like any other
library, fully typed.

## The package

```
acme-tokens/
├── .keyline/
│   ├── tokens.json
│   └── utils/          your own utils, if any
└── package.json
```

```json
{
  "name": "@acme/tokens",
  "version": "1.0.0",
  "type": "module",
  "files": ["dist"],
  "sideEffects": false,
  "exports": {
    ".": "./dist/_generated/index.js",
    "./root.css": "./dist/_generated/root.css"
  },
  "scripts": {
    "build": "keyline build --dist dist",
    "dev": "keyline dev --dist dist"
  },
  "dependencies": {
    "@keylinejs/core": "^1.0.1"
  },
  "devDependencies": {
    "keylinejs": "^0.4.1",
    "typescript": "^6.0.3"
  }
}
```

- **`@keylinejs/core`** - goes in `dependencies` (not `devDependencies`). The published utils
  import their implementation from it, so apps need it installed.
- **`keylinejs`** - the CLI is only needed to build the package.
- **`sideEffects: false`** - lets bundlers drop the utils an app doesn't use.

## `keyline build --dist dist`

`--dist` runs the normal build, compiles `_generated/` and `utils/` to JavaScript with type
declarations and copies the CSS over. The package doesn't need any build setup of its own, and
the output mirrors `.keyline/`:

```
dist/
├── _generated/
│   ├── index.js, index.d.ts
│   ├── makeColor.js, makeColor.d.ts   one pair per util
│   ├── tokens.js, tokens.d.ts
│   ├── root.css
│   └── themes/<name>.css              when tokens.json has themes
└── utils/
    └── border.js, border.d.ts         your own utils
```

Whatever gets published has to type-check. A type error stops the build and leaves the
previous `dist/` alone. The `dist` folder is relative to the folder that holds `.keyline/`.

To export one theme's CSS on its own, add it to `exports`:

```json
"./themes/glass.css": "./dist/_generated/themes/glass.css"
```

## Build before you publish

`npm publish` doesn't run `build`, and a stale or missing `dist/` gets published anyway. Build
in CI or let npm do it for you:

```json
"scripts": {
  "prepublishOnly": "keyline build --dist dist"
}
```

If anything is wrong, `keyline build` exits with a non-zero code and writes nothing, so a
broken `tokens.json` stops the publish before it happens.

## In an app

```sh
npm install @acme/tokens
```

```ts
import "@acme/tokens/root.css";

import { makeColor, makeSpace } from "@acme/tokens";

makeColor("primary-200"); // var(--acme-color-primary-200)
makeColor("tertiary"); // ✖ type error
```

Import `root.css` once in your app's entry. The app doesn't need the `keyline` CLI or a
`.keyline/` folder, and it never reads `tokens.json` since the values are already in the
package.

## Versioning

Token changes are API changes and they should be versioned that way.

- **Major** - renaming or removing a token, a font or a breakpoint. It breaks every app that
  used it at type-check time.
- **Minor** - adding tokens.
- **Patch** - changing a value, like a new shade of `primary`... unless your apps would call it a
  redesign.

## In a monorepo

Inside a single repo, skip publishing entirely. Depend on the tokens package by its workspace
version (`"@acme/tokens": "workspace:*"` in Yarn and pnpm) and run its `dev` script alongside
your app, so a change to `tokens.json` reaches the app as soon as it's saved.

To give each package its own design system instead, see
[Multiple Design Systems](/guides/sharing/multiple-design-systems).
