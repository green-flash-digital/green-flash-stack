---
title: Guides/Utils/makeRadius
---

# makeRadius

A corner radius.

```ts
makeRadius("md"); // var(--acme-radius-md)
```

|                       |                           |
| --------------------- | ------------------------- |
| **Signature**         | `makeRadius(radius)`      |
| **Returns**           | A `var()` reference       |
| **Values**            | `radius` in `tokens.json` |
| **Edit in Studio**    | Radius                    |
| **Follows themes**    | Yes                       |
| **Follows dark mode** | No                        |

## Usage

```ts
import { makeRadius } from "./.keyline/_generated/index.js";

const button = css`
  border-radius: ${makeRadius("md")};
`;

const avatar = css`
  border-radius: ${makeRadius("full")};
`;
```

## Arguments

| Argument | Type              | Description                        |
| -------- | ----------------- | ---------------------------------- |
| `radius` | `Token<"radius">` | A radius from `radius`: `sm`, `md` |

## Output

```css
var(--acme-radius-md) /* 8px */
```

## Values

```json
{ "radius": { "sm": 4, "md": 8, "lg": 12, "full": 9999 } }
```

| Field    | Default | Description                                            |
| -------- | ------- | ------------------------------------------------------ |
| `radius` | `{}`    | Radii by name, in px. `9999` makes a pill or a circle. |

## Themes and dark mode

A theme can change any radius, so a theme with rounder corners only lists the ones it changes.
Radii don't change in dark mode.

## Checks

None.

## Related

- [makeSize](/guides/utils/makesize) - the elements you round
- [makeFocusRing](/guides/utils/makefocusring) - the ring follows `border-radius`
