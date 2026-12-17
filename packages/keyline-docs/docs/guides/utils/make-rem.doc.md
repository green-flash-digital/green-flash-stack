---
title: Guides/Utils/makeRem
---

# makeRem

A px value converted to rem, for one-off lengths that aren't tokens.

```ts
makeRem(24); // 1.5rem
```

|                       |                                        |
| --------------------- | -------------------------------------- |
| **Signature**         | `makeRem(px)`                          |
| **Returns**           | A rem length                           |
| **Values**            | `base.fontSize` in `tokens.json`       |
| **Edit in Studio**    | Foundations                            |
| **Follows themes**    | No: uses the default's `base.fontSize` |
| **Follows dark mode** | No                                     |

## Usage

```ts
import { makeRem } from "./.keyline/_generated/index.js";

const avatar = css`
  width: ${makeRem(56)};
  height: ${makeRem(56)};
`;
```

Stick to tokens wherever you can. `makeRem` accepts any number and doesn't check anything.

## Arguments

| Argument | Type     | Description    |
| -------- | -------- | -------------- |
| `px`     | `number` | A length in px |

## Output

```css
1.5rem
```

px ÷ `base.fontSize`, as a plain value (no CSS variable).

## Values

| Field           | Default | Description                              |
| --------------- | ------- | ---------------------------------------- |
| `base.fontSize` | `16`    | The root font size in px: what `1rem` is |

## Themes and dark mode

Neither. The value is worked out when the util is built, using the top-level `base.fontSize`.

## Checks

None.

## Related

- [makePx](/guides/utils/makepx) - the same, in px
- [makeSpace](/guides/utils/makespace) and [makeSize](/guides/utils/makesize) - lengths that are
  tokens
