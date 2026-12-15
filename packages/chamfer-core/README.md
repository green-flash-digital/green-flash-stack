# @chamfer-css/core

> Typed utilities that bridge the declarative nature of design tokens with the fluid nature of software development.

In engineering, a **chamfer** is a bevel cut into a sharp edge so a part fits once it's actually built. `chamfer-css` does that for design systems: it takes token values (the designer's intent) and turns them into typed CSS utilities (the developer's implementation), so the two never drift apart.

Change a token once and it updates everywhere. Rename or remove one and TypeScript points at every place that used it.

```ts
import { makeColor, makeFocusRing, makeResponsive, makeSpace } from "./.chamfer/theme.js";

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

`chamfer init` creates two files and builds them:

```
.chamfer/
├── tokens.json   values: colors, space, fonts, breakpoints, … (Studio edits this)
├── theme.ts      utils: which make* functions exist and what they do (code)
└── _generated/   written by `chamfer build`; git-ignored
    ├── tokens.ts           tokens.json resolved to final values, `as const`
    ├── root.css            every token as a CSS custom property
    └── tokens.schema.json  validation and autocomplete for tokens.json
```

Import `root.css` once (for example in your app's entry), then import utils from `.chamfer/theme.ts`. Run `chamfer dev` while you work: it rebuilds whenever `tokens.json`, `theme.ts` or anything `theme.ts` imports changes.

## The `-css` suffix

Tokens live in `:root` as CSS custom properties: that's where they exist at runtime. The TypeScript layer is how you use them safely, with autocomplete. It isn't where they live.

## Values: `tokens.json`

Every section has a built-in util:

| Section                     | Util                 | Example                                              |
| --------------------------- | -------------------- | ---------------------------------------------------- |
| `color`                     | `makeColor`          | `makeColor("primary-300", { opacity: 0.5 })`         |
| `semantic`                  | `makeSemanticColor`  | `makeSemanticColor("text")` (switches light/dark)    |
| `color`                     | `makeLightDark`      | `makeLightDark("neutral-50", "neutral-900")`         |
| `sizeAndSpace.space`        | `makeSpace`          | `makeSpace(8)` → rem, `makeSpace(8, { unit: "px" })` |
| `sizeAndSpace.size`         | `makeSize`           | `makeSize("button")`                                 |
| `response.breakpoints`      | `makeResponsive`     | `makeResponsive({ from: "tablet", to: "desktop" })`  |
| `font.families`             | `makeFontFamily`     | `makeFontFamily("source-sans-3")`                    |
| `font.families[].styles`    | `makeFontWeight`     | `makeFontWeight("source-sans-3-bold")`               |
| `font.variants`             | `makeFontVariant`    | `makeFontVariant("heading")` (font + letter-spacing) |
| `custom`                    | `makeCustom`         | `makeCustom("layout-max-width")`                     |
| `scales`                    | your own utils       | see below                                            |
| `sizeAndSpace.baseFontSize` | `makeRem`            | `makeRem(24)` → `1.5rem`                             |
|                             | `makePx`             | `makePx(2)` → `2px`                                  |
|                             | `makeReset`          | `makeReset("button")`                                |
|                             | `makeVisuallyHidden` | `makeVisuallyHidden({ focusable: true })`            |

`tokens.json` should start with `"$schema": "./_generated/tokens.schema.json"`. Your editor then validates it and autocompletes it, using the schema of the chamfer version you have installed. The build validates it too, and stops with a message before writing anything.

**Semantic colors and contrast.** A semantic role picks a color per mode. Give a role `on` to say what it's drawn on, and the build warns when the pair drops below 4.5:1 (WCAG AA) in either mode:

```json
"semantic": {
  "surface": { "light": "background", "dark": "neutral-900" },
  "text": { "light": "neutral-900", "dark": "neutral-50", "on": "surface" }
}
```

## Utils: `theme.ts`

```ts
import { createTheme } from "@chamfer-css/core/theme";

import tokens from "./_generated/tokens.js";
import { focusRing } from "./utils/makeFocusRing.js";

export const theme = createTheme(tokens) // every built-in util
  // A util for a scale whose values live in tokens.json: "scales": { "radius": { "sm": "4px" } }
  .use({ utils: ({ vars }) => ({ makeRadius: vars.radius }) })
  // A util that brings its own tokens (tokens.json `scales.elevation` would replace them)
  .use({
    tokens: { elevation: { low: "0 1px 2px rgb(0 0 0 / 0.1)" } },
    utils: ({ vars }) => ({ makeElevation: vars.elevation })
  })
  // A util with no tokens
  .use({ utils: () => ({ makeTruncate: () => "overflow: hidden; text-overflow: ellipsis;" }) })
  // A shareable util (see below)
  .use(focusRing());

export const { makeColor, makeSpace, makeRadius, makeElevation, makeTruncate, makeFocusRing } =
  theme.utils;
```

- **`.use({ tokens?, utils? })` is the one concept.** `utils` is a pure function of `{ tokens, vars }`. `vars.radius("sm")` returns `var(--ds-radius-sm)`, and `tokens.radius.sm` is the value itself. Each `.use` sees every token added before it, plus its own.
- **Values go in tokens.json; utils go in code.** Prefer `scales` in `tokens.json` for values someone might want to change in Studio. `chamfer add util radius` adds an empty `scales.radius` and the `makeRadius` util for you.
- **Tokens added in code are defaults.** If `tokens.json` defines the same namespace, its values win.
- **Two utils can't share a name.** The build stops if they do.

### Shareable utils

A util you want to reuse (or publish from a tokens package) is a generic function that names the namespaces it needs. It's typed by whichever theme uses it:

```ts
import type { Extension, Scale, Tokens } from "@chamfer-css/core/theme";

const defaults = { focusRing: { width: "2px", offset: "2px" } } as const;

export function focusRing<T extends Tokens & { color: Scale; radius: Scale }>(): Extension<
  T,
  typeof defaults,
  {
    makeFocusRing: (color: keyof T["color"] & string, radius: keyof T["radius"] & string) => string;
  }
> {
  return {
    tokens: defaults,
    utils: ({ vars }) => ({
      makeFocusRing: (color, radius) => `
        outline: ${vars.focusRing("width")} solid ${vars.color(color)};
        outline-offset: ${vars.focusRing("offset")};
        border-radius: ${vars.radius(radius)};
      `
    })
  };
}
```

The built-ins are written the same way (see `src/theme/built-ins/`). Each built-in file holds everything about it: the tokens it makes from `tokens.json`, its checks, and its util.

### More than one design system

Each `createTheme` is typed by its own tokens only, so two design systems can live in one app without their names mixing.

## The build

`chamfer build` runs four steps, and writes nothing unless all of them succeed:

1. **Load:** read and validate `tokens.json`; bundle `theme.ts`.
2. **Compile:** resolve `tokens.json` into final values (color variants, space steps, fonts, …), run your theme against them in memory, and produce the files.
3. **Report:** print warnings and errors; stop on errors.
4. **Write:** format, then replace `_generated/` in one go.

The pure parts are exported for tools such as Studio previews: `resolveTokens`, `checkBuiltIns` and `compile` from `@chamfer-css/core`, and `createTheme` and `toCss` from `@chamfer-css/core/theme`.

## Package exports

| Import                      | What                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `@chamfer-css/core/theme`   | `createTheme`, `toCss`, types for shareable utils. No Node dependencies: safe in apps, workers and SSR. |
| `@chamfer-css/core`         | The `Chamfer` class (build, dev), the build steps, scaffolding                                          |
| `@chamfer-css/core/schemas` | Zod schemas and types for `tokens.json`                                                                 |
| `@chamfer-css/core/schema`  | The JSON Schema for `tokens.json`                                                                       |

**Legacy:** a `.chamfer/` without a `theme.ts` still builds with the old template API (`defineTemplate`, `config.ts`, `@chamfer-css/core/built-ins`). It's deprecated and will be removed once existing token packages move to `theme.ts`.

## License

MIT
