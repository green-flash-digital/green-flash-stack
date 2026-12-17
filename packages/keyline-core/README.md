# @keylinejs/core

> Typed utilities that bridge the declarative nature of design tokens with the fluid nature of software development.

In engineering, a **keyline** is a bevel cut into a sharp edge so a part fits once it's actually built. `keyline` does that for design systems: it takes token values (the designer's intent) and turns them into typed CSS utilities (the developer's implementation), so the two never drift apart.

Change a token once and it updates everywhere. Rename or remove one and TypeScript points at every place that used it.

```ts
import {
  makeColor,
  makeFocusRing,
  makeResponsive,
  makeSpace
} from "./.keyline/_generated/index.js";

const button = css`
  padding: ${makeSpace(8)} ${makeSpace(16)}; /* var(--ds-space-8-rem) … */
  background: ${makeColor("primary")}; /* var(--ds-color-primary) */
  &:focus-visible {
    ${makeFocusRing()}
  }
  ${makeResponsive({ from: "tablet" })} {
    padding: ${makeSpace(12)};
  }
`;

makeColor("tertiary"); // ✖ type error: not a color in this design system
```

## Quick start

```sh
npm install @keylinejs/core
npm install -D keylinejs
npx keyline init
```

`keyline init` creates `tokens.json` and builds it:

```
.keyline/
├── tokens.json         every value: colors, space, fonts, breakpoints, … (Studio edits it)
├── utils/              your own utils, one file each (keyline add util <name>)
└── _generated/         written by `keyline build`; git-ignored
    ├── index.ts           every util: import from here
    ├── make<Name>.ts      one per util
    ├── tokens.ts          every util's token names, as types (Token<"color">)
    ├── root.css           every token as a CSS custom property (every theme)
    ├── themes/<name>.css  one theme on its own, when tokens.json has themes
    └── tokens.schema.json validation and autocomplete for tokens.json
```

Import `root.css` once (for example in your app's entry), then import utils from `.keyline/_generated/index.js`. Run `keyline dev` while you work: it rebuilds whenever `tokens.json` or anything in `utils/` changes.

## The `-css` suffix

Tokens live in `:root` as CSS custom properties: that's where they exist at runtime. The TypeScript layer is how you use them safely, with autocomplete. It isn't where they live.

## Values: `tokens.json`

Each section has a built-in util:

| Section         | Util                                           | Example                                                                       |
| --------------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `color.palette` | `makeColor`                                    | `makeColor("primary-300", { opacity: 0.5 })`                                  |
| `semantic`      | `makeSemanticColor`                            | `makeSemanticColor("text")` (switches light/dark)                             |
| `color.palette` | `makeLightDark`                                | `makeLightDark("neutral-50", "neutral-900")`                                  |
| `space`         | `makeSpace`                                    | `makeSpace(8)` → rem, `makeSpace(8, { unit: "px" })`                          |
| `size`          | `makeSize`                                     | `makeSize("button")`                                                          |
| `breakpoint`    | `makeResponsive`                               | `makeResponsive({ from: "tablet", to: "desktop" })`                           |
| `container`     | `makeContainer`                                | `makeContainer("card")` → `container: card / inline-size;`                    |
| `container`     | `makeContainerQuery`                           | `makeContainerQuery({ name: "card", from: "md" })`                            |
| `radius`        | `makeRadius`                                   | `makeRadius("md")` (px; 9999 for a pill)                                      |
| `layer`         | `makeLayer`                                    | `z-index: ${makeLayer("modal")}`                                              |
| `motion`        | `makeDuration`, `makeEasing`, `makeTransition` | `transition: ${makeTransition(["opacity", "transform"], "base", "standard")}` |
| `focusRing`     | `makeFocusRing`                                | `&:focus-visible { ${makeFocusRing()} }`                                      |
| `font`          | `makeFontFamily`                               | `makeFontFamily("sans")`                                                      |
| `font`          | `makeFontWeight`                               | `makeFontWeight("bold")`                                                      |
| `text`          | `makeText`                                     | `makeText("heading")` (font + letter-spacing)                                 |
| `base.fontSize` | `makeRem`                                      | `makeRem(24)` → `1.5rem`                                                      |
|                 | `makePx`                                       | `makePx(2)` → `2px`                                                           |
|                 | `makeReset`                                    | `makeReset("button")`                                                         |
|                 | `makeVisuallyHidden`                           | `makeVisuallyHidden({ focusable: true })`                                     |
| `custom.<name>` | your own utils                                 | see below                                                                     |

```jsonc
{
  "$schema": "./_generated/tokens.schema.json",
  "prefix": "ds", // --ds-color-primary
  "base": { "fontSize": 16, "grid": 4, "gridCheck": "error", "contrastCheck": "warn" },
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
  "container": { "names": ["card", "sidebar"], "widths": { "sm": 320, "md": 480, "lg": 640 } },
  "radius": { "sm": 4, "md": 8, "full": 9999 },
  "layer": ["dropdown", "sticky", "modal", "toast", "tooltip"], // lowest first
  "focusRing": { "color": "interactive", "width": 2, "offset": 2 }, // a semantic role or a color
  "motion": {
    "duration": { "fast": 120, "base": 200, "slow": 320 }, // ms
    "easing": { "standard": "cubic-bezier(0.2, 0, 0, 1)", "enter": "cubic-bezier(0, 0, 0, 1)" }
  },
  "font": {
    "sans": { "name": "Source Sans 3", "fallback": "sans-serif", "weights": ["regular", "bold"] },
    "mono": { "name": "JetBrains Mono", "fallback": "monospace", "weights": ["regular"] }
  },
  "text": {
    "body": { "font": "sans", "weight": "regular", "size": 16, "lineHeight": 1.5 },
    "heading": {
      "font": "sans",
      "weight": "bold",
      "size": 32,
      "lineHeight": 1.2,
      "letterSpacing": "-0.02em"
    }
  },
  "custom": { "elevation": { "low": "0 1px 2px rgb(0 0 0 / 0.1)" } }
}
```

- **`$schema`** points at the schema the build writes, so your editor validates and autocompletes `tokens.json` with the schema of the keyline version you have installed. The build validates it too, and stops with a message before writing anything.
- **Names:** token names are kebab-case (`primary-50`, `ultra-wide`), because they become CSS variables. Util names under `custom` are camelCase (`dropShadow`), because they become `makeDropShadow`.
- **Fonts are named by their job** (`sans`, `mono`, `display`), not their typeface, so a theme can swap Source Sans 3 for Inter behind `makeFontFamily("sans")`. `fallback` is `"sans-serif"`, `"serif"` or `"monospace"` (each becomes a full system stack) or your own CSS list. `weights` are the weights your app loads; keyline doesn't load fonts.
- **Text styles** (`text`) set a font, weight, size, line height and letter spacing at once. Each must use a real font, in a weight that font is loaded in. The build checks it, and so does your editor as you type: the `_generated/tokens.schema.json` the build writes lists your fonts, and each font's weights.
- **Container queries.** `container.names` are the elements children respond to (`makeContainer("card")` on the card), and `container.widths` the widths they respond at: `makeContainerQuery({ name: "card", from: "md" })` writes `@container card (min-width: 480px)`. Queries always name their container, so one never lands on whichever container happens to be nearest. Like breakpoints, the widths are written into the queries (CSS can't use variables there), so they're the same in every theme.
- **Layers** are listed lowest first, and each is a z-index 100 above the last (`dropdown` 100, `sticky` 200 …), leaving room for z-indexes inside a layer. Only the order is yours, so two layers can't tie and nobody reaches for 9999. Elements in the browser's top layer (`<dialog>` opened with `showModal()`, popovers) sit above every z-index.
- **Motion respects reduced motion for you.** Under `prefers-reduced-motion: reduce`, root.css drops every duration to 0.01ms (not 0, which would never fire `transitionend`), so anything built with `makeDuration` or `makeTransition` stops moving. Fades stop too. Keyframe animations take `makeDuration` the same way: `animation: fade-in ${makeDuration("slow")} ${makeEasing("enter")}`.
- **The focus ring is an outline,** so it follows `border-radius`, takes no space, and still shows in forced-colors mode (Windows High Contrast), where box-shadow rings vanish. Its color names a semantic role, so it can change with light and dark mode. The build warns when the ring is under 3:1 against any surface role (WCAG 1.4.11) or thinner than 2px (2.4.13). `makeFocusRing({ inset: true })` draws it inside the element, for ones a container clips.
- **The grid.** Space steps are multiples of `base.grid`. Size values and exact space values must be too: a size of 11 on a 4px grid fails the build. Set `base.gridCheck` to `"warn"` to only warn, or to `"off"`.
- **Contrast can fail the build.** Both contrast checks (semantic roles and the focus ring) warn by default. Set `base.contrastCheck` to `"error"` to fail the build instead, or `"off"` to skip them.
- **Semantic colors and contrast.** A semantic role picks a color per mode. Give a role `on` to say what it's drawn on, and the build warns when the pair drops below 4.5:1 (WCAG AA) in either mode:

  ```json
  "semantic": {
    "surface": { "light": "background", "dark": "neutral-900" },
    "text": { "light": "neutral-900", "dark": "neutral-50", "on": "surface" }
  }
  ```

## Themes and dark mode

The top-level values are the `default` theme. A theme under `themes` lists only what it changes; everything else is inherited. `dark` overrides colors for dark mode, at the top level or in a theme:

```json
{
  "color": {
    "palette": { "primary": { "hue": 172, "variants": 10 }, "surface": { "hex": "#ffffff" } }
  },
  "radius": { "md": 8 },
  "dark": { "color": { "palette": { "surface": { "hex": "#16161d" } } } },
  "themes": {
    "glass": {
      "color": { "palette": { "primary": { "hue": 210 } } },
      "radius": { "md": 16 },
      "dark": { "color": { "palette": { "surface": { "hex": "#1e2433" } } } }
    }
  }
}
```

```css
:root,
[data-theme="default"] {
  --acme-color-surface: light-dark(oklch(1 0 0), oklch(0.2035 0.0139 285.12));
  --acme-radius-md: 8px;
  /* … */
}
[data-theme="glass"] {
  --acme-color-primary: oklch(0.6635 0.1163 213.45);
  --acme-color-surface: light-dark(oklch(1 0 0), oklch(0.2616 0.0296 267.49));
  --acme-radius-md: 16px;
  /* only what changes, plus the values that use var() */
}
```

- **Switch themes** with `data-theme="glass"` on any element. `themes` and the `Theme` type are exported from `_generated/index.js`.
- **Themes change values, not tokens.** Every theme must produce exactly the default's tokens: a theme that would add a color, or drop a variant, fails the build. So every util works in every theme.
- **Dark mode is colors only,** because a color that differs is emitted as CSS `light-dark()`, which takes colors only. Set `color-scheme: light dark` (or `dark`) on an element and its colors follow, the OS setting included. Dark builds up in layers: the top-level values, then the top-level `dark`, then the theme, then the theme's `dark`.
- **Checks run per theme and per mode** (grid, contrast, your own), with paths like `themes.glass.semantic.text`. A problem the default already has isn't repeated for each theme.
- **One theme only:** `_generated/themes/<name>.css` has that theme's complete values on `:root`, for an app that ships just one.

A util that should follow themes returns `cssVar(token)` (a `var()` reference), never the value itself: the value is resolved for the default theme when the util is made.

## Your own utils: `defineUtil`

A util is one file in `.keyline/utils/`, named after it. Its values go in `tokens.json` under `custom.<name>`. `keyline add util border` creates both:

```ts
// .keyline/utils/border.ts
import { defineUtil } from "@keylinejs/core";

import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "border", // makeBorder; --ds-border-*; tokens.json custom.border
  // build time: the whole tokens.json → this util's CSS variables
  toVars: (config) =>
    Object.fromEntries(Object.entries(config.custom.border).map(([name, px]) => [name, `${px}px`])),
  // what toVars returned, then helpers → the util itself
  toUtil:
    (vars, { cssVar }) =>
    (width: Token<"border">) =>
      cssVar(width)
});
```

```ts
makeBorder("thin"); // "var(--ds-border-thin)"
makeBorder("xl"); // ✖ type error
```

- **`toVars(config)`** gets the whole `tokens.json` (typed, with defaults filled in) and returns this util's CSS variables: token name → CSS value. It runs at build time only, so it can do real work.
- **`toUtil(vars, { cssVar, prefix, data })`** returns the util. `makeBorder` is exactly that function, so its type is the signature you wrote. **A util always returns a string**; anything else is a type error.
- **`toData(config)`** (optional) returns plain JSON that `toUtil` gets as `data`, typed by what `toData` returned: `toData: ({ base }) => ({ grid: base.grid })`, then `(_vars, { data }) => (steps: number) => \`${steps * data.grid}px\``. It's for what a CSS variable can't do, like the pixel widths a container query needs. `toUtil`never sees`tokens.json`: an app gets this util's vars and data, nothing else, so return only what `toUtil` reads.
- **`CreateMake<Make, Vars, Data>`** types a factory written outside `defineUtil`: `const createMakeGutter: CreateMake<MakeGutter, CSSVars, { grid: number }> = (_vars, { data }) => …`.
- **`Token<"border">`** is the util's token names, written out by the build from your real values. Rename a value in `tokens.json` and every call site that used it is a type error after the next build.
- **`check`** (optional) reports problems with the values at build time: `check: ({ config, vars, all, mode }) => [{ level: "error", message: "…", path: "custom.border" }]`. It runs once per theme and color mode (`mode` is `"light"` or `"dark"`), with that theme's values; paths are relative to the theme, so `custom.border` is reported as `themes.glass.custom.border` when glass is the problem.
- **Composed utils** import other utils: `import { makeColor } from "../_generated/makeColor.js"`.
- **No values?** A util doesn't need any: `toVars: () => ({})`.

The build writes `_generated/makeBorder.ts`, which calls your `toUtil` with the vars written in, so nothing is computed when your app loads:

```ts
import definition from "../utils/border.js";

export const makeBorder = definition.toUtil(
  { thin: "1px", thick: "2px" },
  { prefix: "ds", cssVar: (token) => `var(--ds-border-${token})` }
);
```

The built-ins are written the same way (`src/runtime/built-ins/`): each is a definition that reads its own section of `tokens.json`. Each also exports a type (`MakeColor<Tokens>`) that the generated file uses to type it by your token names.

### More than one design system

Each `.keyline/` is typed by its own tokens only, so two design systems can live in one app without their names mixing.

## The build

`keyline build` runs four steps, and writes nothing unless all of them succeed:

1. **Load:** read and validate `tokens.json`; bundle `utils/*.ts`.
2. **Compile:** run every util's `toVars` against `tokens.json`, once per theme and color mode; check that every theme makes the same tokens; run the checks (grid, contrast, names, your own); and produce the files.
3. **Report:** print warnings and errors; stop on errors.
4. **Write:** format, then replace `_generated/` in one go.
5. **Dist** (only with `--dist <dir>`): compile `_generated/` and `utils/` to JavaScript with type declarations in `<dir>`, and copy the CSS. A type error fails the build and keeps the previous `<dir>`.

### Publishing a tokens package

To share your utils, publish the package that holds `.keyline/`. `keyline build --dist dist` writes everything it needs, mirroring `.keyline/`:

```json
{
  "name": "@acme/tokens",
  "type": "module",
  "files": ["dist"],
  "exports": {
    ".": "./dist/_generated/index.js",
    "./root.css": "./dist/_generated/root.css"
  },
  "scripts": { "build": "keyline build --dist dist" }
}
```

Add `@keylinejs/core` to `dependencies`, not `devDependencies`: the published utils import their implementation from `@keylinejs/core`. Apps then `import { makeColor } from "@acme/tokens"` and `import "@acme/tokens/root.css"`.

The pure parts (`compile`, `resolveBuiltInVars`) are exported for tools such as Studio previews.

## Package exports

Apps and util files import one thing: `@keylinejs/core`.

| Export                   | What's in it                                                                                                                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@keylinejs/core`        | `defineUtil` and its types, the `Make*` types, and the `createMake*` functions the generated files call. No Node, zod or chroma, and tree-shakable: an app that uses only `makeSpace` bundles about 0.5 KB, its values included. |
| `@keylinejs/core/schema` | The JSON Schema for `tokens.json`                                                                                                                                                                                                |

Two more are for keyline's own tools, not apps: `@keylinejs/core/node` (the build, for the `keyline` CLI) and `@keylinejs/core/studio` (the browser-side build and contrast checks, for Keyline Studio).

## License

MIT
