---
title: Guides/Custom Utils/Advanced Utils
---

# Advanced Utils

## `check`: report problems with the values

`check` runs at build time and returns any problems it finds. Errors stop the build and
warnings are printed.

```ts
export default defineUtil({
  name: "border",
  toVars: (config) =>
    Object.fromEntries(Object.entries(config.custom.border).map(([name, px]) => [name, `${px}px`])),
  toUtil:
    (_vars, { cssVar }) =>
    (width: Token<"border">) =>
      cssVar(width),
  check: ({ config }) =>
    Object.entries(config.custom.border)
      .filter(([, px]) => Number(px) > 4)
      .map(([name, px]) => ({
        level: "warning" as const,
        message: `A ${px}px border is heavy; keep borders at 4px or less.`,
        path: `custom.border.${name}`
      }))
});
```

```
custom.border.heavy: A 6px border is heavy; keep borders at 4px or less.
```

`check` gets:

| Field    | What it is                                              |
| -------- | ------------------------------------------------------- |
| `config` | `tokens.json`, for the theme being checked              |
| `vars`   | What this util's `toVars` returned, for that theme      |
| `all`    | Every util's vars, by name: `all.color`, `all.semantic` |
| `mode`   | `"light"` or `"dark"`                                   |

It runs once per theme and per color mode, with that theme's values. Paths are relative to
the theme, so `custom.border` is reported as `themes.glass.custom.border` when glass is the
problem. If the same problem is found twice, it's only reported once.

Each problem is `{ level, message, path?, code? }`. `level` is `"error"` or `"warning"` and
`path` says where in `tokens.json` the problem is.

## `toData`: values CSS variables can't carry

Some utils need values at runtime that can't be CSS variables, like a pixel width written into
a container query. `toData` returns plain JSON that `toUtil` gets as `data`:

```ts
export default defineUtil({
  name: "gutter",
  toVars: () => ({}),
  toData: ({ base }) => ({ grid: base.grid }),
  toUtil:
    (_vars, { data }) =>
    (steps: number) =>
      `${steps * data.grid}px`
});
```

```ts
makeGutter(3); // 12px
```

`data` is typed by whatever `toData` returns. Everything it returns gets written into your
app, so only return what `toUtil` actually reads.

`toUtil` never sees `tokens.json` itself. Your app only ever gets each util's vars and data.

## Composed utils: using other utils

A util can use other utils. Import them from `_generated/`:

```ts
import { defineUtil } from "@keylinejs/core";

import { makeColor } from "../_generated/makeColor.js";
import type { Token } from "../_generated/tokens.js";

export default defineUtil({
  name: "elevation",
  toVars: (config) =>
    Object.fromEntries(
      Object.entries(config.custom.elevation).map(([name, px]) => [
        name,
        `0 ${px}px ${Number(px) * 2}px ${makeColor("neutral-900", { opacity: 0.15 })}`
      ])
    ),
  toUtil:
    (_vars, { cssVar }) =>
    (level: Token<"elevation">) =>
      cssVar(level)
});
```

```json
{ "custom": { "elevation": { "low": 2, "high": 12 } } }
```

```ts
makeElevation("high"); // var(--acme-elevation-high)
```

Since the shadow is built from `makeColor` (a `var()` reference), it's repeated in each
theme's CSS and follows that theme's colors. This even works from a fresh clone before
`_generated/` exists, since the build provides the built-ins your utils import.

## Utils with no values

A util doesn't actually need any values. Return no variables and skip `custom` entirely:

```ts
export default defineUtil({
  name: "truncate",
  toVars: () => ({}),
  toUtil: () => () => "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
});
```

## `CreateMake`: typing a factory on its own

To write `toUtil` outside of `defineUtil` (to share it or test it, let's say), type it with
`CreateMake<Make, Vars, Data>`:

```ts
import type { CreateMake, CSSVars } from "@keylinejs/core";

type MakeGutter = (steps: number) => string;

export const createMakeGutter: CreateMake<MakeGutter, CSSVars, { grid: number }> =
  (_vars, { data }) =>
  (steps) =>
    `${steps * data.grid}px`;
```

## Errors the build reports

- The util's `name` doesn't match its file name, isn't camelCase, or is a built-in's name.
- A token name `toVars` returns isn't kebab-case.
- `toVars` or `check` throws.
- The file has no `export default defineUtil(…)`.

A `custom` entry with no util file is a warning.
