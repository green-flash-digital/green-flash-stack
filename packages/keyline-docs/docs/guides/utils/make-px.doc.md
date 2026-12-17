---
title: Guides/Utils/makePx
---

# makePx

A number as a px length, for one-off values that aren't tokens.

```ts
makePx(2); // 2px
```

|                       |                 |
| --------------------- | --------------- |
| **Signature**         | `makePx(value)` |
| **Returns**           | A px length     |
| **Values**            | None            |
| **Edit in Studio**    | None            |
| **Follows themes**    | No              |
| **Follows dark mode** | No              |

## Usage

```ts
import { makePx } from "./.keyline/_generated/index.js";

const divider = css`
  border-top: ${makePx(1)} solid currentColor;
`;
```

## Arguments

| Argument | Type     | Description    |
| -------- | -------- | -------------- |
| `value`  | `number` | A length in px |

## Output

```css
2px
```

## Values

None.

## Themes and dark mode

Neither: it's a plain value.

## Checks

None.

## Related

- [makeRem](/guides/utils/makerem): the same, in rem.
