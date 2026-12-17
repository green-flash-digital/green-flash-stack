---
title: Guides/Utils/makeSpace
---

# makeSpace

A space step for padding, gaps and margins, on your grid.

```ts
makeSpace(16); // var(--acme-space-16-rem), which is 1rem
makeSpace(16, { unit: "px" }); // var(--acme-space-16-px), which is 16px
```

|                       |                             |
| --------------------- | --------------------------- |
| **Signature**         | `makeSpace(step, options?)` |
| **Returns**           | A `var()` reference         |
| **Values**            | `space` in `tokens.json`    |
| **Edit in Studio**    | Space                       |
| **Follows themes**    | No: the same in every theme |
| **Follows dark mode** | No                          |

## Usage

```ts
import { makeSpace } from "./.keyline/_generated/index.js";

const card = css`
  padding: ${makeSpace(16)} ${makeSpace(24)};
  display: grid;
  gap: ${makeSpace(8)};
  margin-inline: calc(-1 * ${makeSpace(8)});
`;
```

For negative space, multiply it: `calc(-1 * ${makeSpace(8)})`. Writing `-${makeSpace(8)}` gives
you `-var(…)`, which isn't valid CSS.

## Arguments

| Argument       | Type                        | Description                                                                     |
| -------------- | --------------------------- | ------------------------------------------------------------------------------- |
| `step`         | a space step, in px         | One of your steps: `4`, `8`, `12` … A number that isn't a step is a type error. |
| `options.unit` | `"rem"` (default) or `"px"` | rem grows with the browser's text size (WCAG 1.4.4); px doesn't.                |

## Output

```css
var(--acme-space-16-rem) /* 1rem */
var(--acme-space-16-px)  /* 16px */
```

Every step is written in both units, so you can mix and match them.

## Values

```json
{ "space": { "steps": 10 } }
```

```json
{ "space": { "values": [4, 8, 12, 16, 24, 32, 48, 64] } }
```

| Field          | Default | Description                                                        |
| -------------- | ------- | ------------------------------------------------------------------ |
| `space.steps`  | `10`    | How many steps on the grid: `10` on a 4px grid gives 4, 8, 12 … 40 |
| `space.values` | none    | Exact steps in px instead of `steps`. Each must be on the grid.    |

The grid is `base.grid` (4px by default), and rem is px ÷ `base.fontSize` (16 by default).

## Themes and dark mode

A theme can't change the space steps. Changing them adds or removes tokens and the build stops.
Space doesn't change in dark mode.

## Checks

| Check          | Level            | When                                           |
| -------------- | ---------------- | ---------------------------------------------- |
| `off-grid`     | `base.gridCheck` | An exact value isn't a multiple of `base.grid` |
| `theme-tokens` | error            | A theme changes the steps                      |

## Related

- [makeSize](/guides/utils/makesize) - heights of buttons and inputs
- [makeRem](/guides/utils/makerem) and [makePx](/guides/utils/makepx) - one-off lengths
