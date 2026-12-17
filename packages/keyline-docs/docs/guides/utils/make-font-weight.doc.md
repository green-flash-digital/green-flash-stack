---
title: Guides/Utils/makeFontWeight
---

# makeFontWeight

A font weight, by name.

```ts
makeFontWeight("bold"); // var(--acme-font-weight-bold), which is 700
```

|                       |                                            |
| --------------------- | ------------------------------------------ |
| **Signature**         | `makeFontWeight(weight)`                   |
| **Returns**           | A `var()` reference                        |
| **Values**            | `font.*.weights` in `tokens.json`          |
| **Edit in Studio**    | Type                                       |
| **Follows themes**    | No: a weight is the same number everywhere |
| **Follows dark mode** | No                                         |

## Usage

```ts
import { makeFontWeight } from "./.keyline/_generated/index.js";

const strong = css`
  font-weight: ${makeFontWeight("semi-bold")};
`;
```

## Arguments

| Argument | Type          | Description                                        |
| -------- | ------------- | -------------------------------------------------- |
| `weight` | a weight name | Any weight at least one of your fonts is loaded in |

## Output

```css
var(--acme-font-weight-bold) /* 700 */
```

## Values

Weights come from each font's `weights` list, and they use names instead of numbers:

| Name          | Weight | Name         | Weight |
| ------------- | ------ | ------------ | ------ |
| `thin`        | 100    | `semi-bold`  | 600    |
| `extra-light` | 200    | `bold`       | 700    |
| `light`       | 300    | `extra-bold` | 800    |
| `regular`     | 400    | `black`      | 900    |
| `medium`      | 500    |              |        |

## Themes and dark mode

Neither. Each name is always the same number.

## Checks

None of its own. A text style has to use a weight its font is loaded in. See
[makeText](/guides/utils/maketext#checks).

## Related

- [makeFontFamily](/guides/utils/makefontfamily) - the font
- [makeText](/guides/utils/maketext) - a whole text style
