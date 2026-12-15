# @chamfer-css/core

> Typed utilities that bridge the declarative nature of design tokens with the fluid nature of software development.

In engineering, a **chamfer** is a bevel cut into a sharp edge so a part fits once it's actually built. `chamfer-css` does that for design systems: it takes token values (the designer's intent) and turns them into typed CSS utilities (the developer's implementation), so the two never drift apart.

Change a token once and it updates everywhere. Rename or remove one and TypeScript points at every place that used it.

```ts
import {
  makeColor,
  makeFocusRing,
  makeResponsive,
  makeSpace
} from "./.chamfer/_generated/index.js";

const button = css`
  padding: ${makeSpace(8)} ${makeSpace(16)}; /* var(--ds-space-8-rem) … */
  background: ${makeColor("primary")}; /* var(--ds-color-primary) */
  &:focus-visible {
    ${makeFocusRing("secondary", "md")}
  }
  ${makeResponsive({ from: "tablet" })} {
    padding: ${makeSpace(12)};
  }
`;

makeColor("tertiary"); // ✖ type error: not a color in this design system
```

## Quick start

```sh
npm install @chamfer-css/core
npm install -D chamfer
npx chamfer init
```

`chamfer init` creates `tokens.json` and builds it:

```
.chamfer/
├── tokens.json         every value: colors, space, fonts, breakpoints, … (Studio edits it)
├── utils/              your own utils, one file each (chamfer add util <name>)
└── _generated/         written by `chamfer build`; git-ignored
    ├── index.ts           every util: import from here
    ├── make<Name>.ts      one per util
    ├── tokens.ts          every util's token names, as types (Token<"color">)
    ├── config.ts          tokens.json, validated
    ├── root.css           every token as a CSS custom property
    └── tokens.schema.json validation and autocomplete for tokens.json
```

Import `root.css` once (for example in your app's entry), then import utils from `.chamfer/_generated/index.js`. Run `chamfer dev` while you work: it rebuilds whenever `tokens.json` or anything in `utils/` changes.

## The `-css` suffix

Tokens live in `:root` as CSS custom properties: that's where they exist at runtime. The TypeScript layer is how you use them safely, with autocomplete. It isn't where they live.

## Values: `tokens.json`

Each section has a built-in util:

| Section         | Util                 | Example                                              |
| --------------- | -------------------- | ---------------------------------------------------- |
| `color.palette` | `makeColor`          | `makeColor("primary-300", { opacity: 0.5 })`         |
| `semantic`      | `makeSemanticColor`  | `makeSemanticColor("text")` (switches light/dark)    |
| `color.palette` | `makeLightDark`      | `makeLightDark("neutral-50", "neutral-900")`         |
| `space`         | `makeSpace`          | `makeSpace(8)` → rem, `makeSpace(8, { unit: "px" })` |
| `size`          | `makeSize`           | `makeSize("button")`                                 |
| `breakpoint`    | `makeResponsive`     | `makeResponsive({ from: "tablet", to: "desktop" })`  |
| `font.family`   | `makeFontFamily`     | `makeFontFamily("source-sans-3")`                    |
| `font.family`   | `makeFontWeight`     | `makeFontWeight("source-sans-3-bold")`               |
| `font.variant`  | `makeFontVariant`    | `makeFontVariant("heading")` (font + letter-spacing) |
| `base.fontSize` | `makeRem`            | `makeRem(24)` → `1.5rem`                             |
|                 | `makePx`             | `makePx(2)` → `2px`                                  |
|                 | `makeReset`          | `makeReset("button")`                                |
|                 | `makeVisuallyHidden` | `makeVisuallyHidden({ focusable: true })`            |
| `custom.<name>` | your own utils       | see below                                            |

```jsonc
{
  "$schema": "./_generated/tokens.schema.json",
  "prefix": "ds", // --ds-color-primary
  "base": { "fontSize": 16, "grid": 4, "gridCheck": "error" },
  "color": {
    "vibe": { "type": "jewel", "lightness": 0.65, "chroma": 0.14 },
    "palette": {
      "primary": { "hue": 172, "variants": 10 }, // primary, primary-50 … primary-900
      "neutral": { "hex": "#64748b", "variants": { "dark": "#0f172a", "light": "#f1f5f9" } },
      "accent": { "hex": "#7c3aed", "variants": ["light", "dark"] } // accent-light, accent-dark
    }
  },
  "semantic": { "text": { "light": "neutral-dark", "dark": "neutral-light" } },
  "space": { "steps": 10 }, // 4, 8 … 40 on a 4px grid; or { "values": [4, 8, 12, 24] }
  "size": { "button": 40, "input": 36 },
  "breakpoint": { "tablet": 768, "desktop": 1280 },
  "font": {
    "family": { "source-sans-3": { "name": "Source Sans 3", "weights": ["regular", "bold"] } },
    "variant": {
      "body": { "family": "source-sans-3", "weight": "regular", "size": 16, "lineHeight": 1.5 }
    }
  },
  "custom": { "radius": { "sm": 4, "md": 8 } }
}
```

- **`$schema`** points at the schema the build writes, so your editor validates and autocompletes `tokens.json` with the schema of the chamfer version you have installed. The build validates it too, and stops with a message before writing anything.
- **Names:** token names are kebab-case (`primary-50`, `ultra-wide`), because they become CSS variables. Util names under `custom` are camelCase (`focusRing`), because they become `makeFocusRing`.
- **The grid.** Space steps are multiples of `base.grid`. Size values and exact space values must be too: a size of 11 on a 4px grid fails the build. Set `base.gridCheck` to `"warn"` to only warn, or to `"off"`.
- **Semantic colors and contrast.** A semantic role picks a color per mode. Give a role `on` to say what it's drawn on, and the build warns when the pair drops below 4.5:1 (WCAG AA) in either mode:

  ```json
  "semantic": {
    "surface": { "light": "background", "dark": "neutral-900" },
    "text": { "light": "neutral-900", "dark": "neutral-50", "on": "surface" }
  }
  ```

## Your own utils: `defineUtil`

A util is one file in `.chamfer/utils/`, named after it. Its values go in `tokens.json` under `custom.<name>`. `chamfer add util radius` creates both:

```ts
// .chamfer/utils/radius.ts
import { defineUtil } from "@chamfer-css/core/runtime";

import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "radius", // makeRadius; --ds-radius-*; tokens.json custom.radius
  // build time: the whole tokens.json → this util's CSS variables
  toVars: (config) =>
    Object.fromEntries(Object.entries(config.custom.radius).map(([name, px]) => [name, `${px}px`])),
  // what toVars returned, then helpers → the util itself
  toUtil:
    (vars, { cssVar }) =>
    (size: Token<"radius">) =>
      cssVar(size)
});
```

```ts
makeRadius("md"); // "var(--ds-radius-md)"
makeRadius("xl"); // ✖ type error
```

- **`toVars(config)`** gets the whole `tokens.json` (typed, with defaults filled in) and returns this util's CSS variables: token name → CSS value. It runs at build time only, so it can do real work.
- **`toUtil(vars, { config, cssVar, prefix })`** returns the util. `makeRadius` is exactly that function, so its type is the signature you wrote. **A util always returns a string**; anything else is a type error.
- **`Token<"radius">`** is the util's token names, written out by the build from your real values. Rename a value in `tokens.json` and every call site that used it is a type error after the next build.
- **`check`** (optional) reports problems with the values at build time: `check: ({ config, vars, all }) => [{ level: "error", message: "…", path: "custom.radius" }]`.
- **Composed utils** import other utils: `import { makeColor } from "../_generated/makeColor.js"`.
- **No values?** A util doesn't need any: `toVars: () => ({})`.

The build writes `_generated/makeRadius.ts`, which calls your `toUtil` with the vars written in, so nothing is computed when your app loads:

```ts
import definition from "../utils/radius.js";
import { config } from "./config.js";

export const makeRadius = definition.toUtil(
  { sm: "4px", md: "8px" },
  { config, prefix: config.prefix, cssVar: (token) => `var(--ds-radius-${token})` }
);
```

The built-ins are written exactly the same way (`src/runtime/built-ins/`): each is a `defineUtil` that reads its own section of `tokens.json`. Each also exports a type (`MakeColor<Tokens>`) that the generated file uses to type it by your token names.

### More than one design system

Each `.chamfer/` is typed by its own tokens only, so two design systems can live in one app without their names mixing.

## The build

`chamfer build` runs four steps, and writes nothing unless all of them succeed:

1. **Load:** read and validate `tokens.json`; bundle `utils/*.ts`.
2. **Compile:** run every util's `toVars` against `tokens.json`, run the checks (grid, contrast, names, your own), and produce the files.
3. **Report:** print warnings and errors; stop on errors.
4. **Write:** format, then replace `_generated/` in one go.

The pure parts (`compile`, `resolveBuiltInVars`) are exported for tools such as Studio previews.

## Package exports

| Import                      | What                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@chamfer-css/core/runtime` | `defineUtil`, the built-ins and their types. No Node dependencies: safe in apps, workers and SSR.                     |
| `@chamfer-css/core`         | The `Chamfer` class (build, dev), the build steps, scaffolding, `TokensFileSchema`                                    |
| `@chamfer-css/core/schema`  | The JSON Schema for `tokens.json`                                                                                     |
| `@chamfer-css/core/color`   | Color math: palette variants, conversions, accessible text color and contrast checks (used by `makeColor` and Studio) |

`@chamfer-css/core/schemas` is the older tokens shape (plus its space-variant helpers) that Studio still reads and writes; it goes away when Studio moves to `tokens.json`'s current shape.

## License

MIT
