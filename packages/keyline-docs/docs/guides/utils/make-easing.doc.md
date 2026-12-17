---
title: Guides/Utils/makeEasing
---

# makeEasing

A timing function for transitions and animations.

```ts
makeEasing("enter"); // var(--acme-easing-enter)
```

|                       |                                  |
| --------------------- | -------------------------------- |
| **Signature**         | `makeEasing(easing)`             |
| **Returns**           | A `var()` reference              |
| **Values**            | `motion.easing` in `tokens.json` |
| **Edit in Studio**    | Motion                           |
| **Follows themes**    | Yes                              |
| **Follows dark mode** | No                               |

## Usage

```ts
import { makeDuration, makeEasing } from "./.keyline/_generated/index.js";

const slideIn = css`
  animation: slide-in ${makeDuration("base")} ${makeEasing("enter")};
`;
```

## Arguments

| Argument | Type              | Description                    |
| -------- | ----------------- | ------------------------------ |
| `easing` | `Token<"easing">` | An easing from `motion.easing` |

## Output

```css
var(--acme-easing-enter) /* cubic-bezier(0, 0, 0, 1) */
```

## Values

```json
{
  "motion": {
    "easing": {
      "standard": "cubic-bezier(0.2, 0, 0, 1)",
      "enter": "cubic-bezier(0, 0, 0, 1)",
      "exit": "cubic-bezier(0.3, 0, 1, 1)"
    }
  }
}
```

| Field           | Default | Description                                                                           |
| --------------- | ------- | ------------------------------------------------------------------------------------- |
| `motion.easing` | `{}`    | Easings by name: a keyword (`ease-out`), `cubic-bezier(…)`, `linear(…)` or `steps(…)` |

Use ease out (fast, then slow) for things arriving and ease in for things leaving.

## Themes and dark mode

A theme can change any easing. Easings don't change in dark mode.

## Checks

| Check            | Level | When                                                                                         |
| ---------------- | ----- | -------------------------------------------------------------------------------------------- |
| `tokens-invalid` | error | An easing isn't a timing function, or a `cubic-bezier`'s 1st or 3rd number is outside 0 to 1 |

## Related

- [makeDuration](/guides/utils/makeduration) - how long
- [makeTransition](/guides/utils/maketransition) - a whole `transition` value
