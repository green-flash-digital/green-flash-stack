---
title: Guides/Utils/makeSize
---

# makeSize

The height of an inline element, like a button, an input or an icon button.

```ts
makeSize("button"); // var(--acme-size-button-rem), which is 2.5rem
makeSize("button", { unit: "px" }); // var(--acme-size-button-px), which is 40px
```

|                       |                            |
| --------------------- | -------------------------- |
| **Signature**         | `makeSize(size, options?)` |
| **Returns**           | A `var()` reference        |
| **Values**            | `size` in `tokens.json`    |
| **Edit in Studio**    | Sizes                      |
| **Follows themes**    | Yes                        |
| **Follows dark mode** | No                         |

## Usage

```ts
import { makeSize } from "./.keyline/_generated/index.js";

const button = css`
  height: ${makeSize("button")};
  min-width: ${makeSize("button")};
`;
```

## Arguments

| Argument       | Type                        | Description                                                      |
| -------------- | --------------------------- | ---------------------------------------------------------------- |
| `size`         | `Token<"size">`             | A size from `size`: `button`, `input`.                           |
| `options.unit` | `"rem"` (default) or `"px"` | rem grows with the browser's text size (WCAG 1.4.4); px doesn't. |

## Output

```css
var(--acme-size-button-rem) /* 2.5rem */
var(--acme-size-button-px)  /* 40px */
```

## Values

```json
{ "size": { "button": 40, "input": 36, "icon-button": 32 } }
```

| Field  | Default | Description                                        |
| ------ | ------- | -------------------------------------------------- |
| `size` | `{}`    | Sizes by name, in px. Each must be on `base.grid`. |

## Themes and dark mode

A theme can change a size's value, but it can't add or remove sizes. Sizes don't change in dark
mode.

## Checks

| Check      | Level            | When                                   |
| ---------- | ---------------- | -------------------------------------- |
| `off-grid` | `base.gridCheck` | A size isn't a multiple of `base.grid` |

Studio also checks each size as a tap target. 24px meets WCAG 2.5.8 (AA) and 44px meets 2.5.5
(AAA).

## Related

- [makeSpace](/guides/utils/makespace) - padding, gaps and margins
- [makeRadius](/guides/utils/makeradius) - corners for the same elements
