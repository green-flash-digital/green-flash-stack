---
title: Guides/Utils/makeTransition
---

# makeTransition

A `transition` value for one or more properties, from a duration and an easing.

```ts
makeTransition(["opacity", "transform"], "base", "standard");
// opacity var(--acme-duration-base) var(--acme-easing-standard), transform var(--acme-duration-base) var(--acme-easing-standard)
```

|                       |                                                |
| --------------------- | ---------------------------------------------- |
| **Signature**         | `makeTransition(properties, duration, easing)` |
| **Returns**           | A `transition` value                           |
| **Values**            | `motion` in `tokens.json`                      |
| **Edit in Studio**    | Motion                                         |
| **Follows themes**    | Yes                                            |
| **Follows dark mode** | No                                             |

## Usage

```ts
import { makeTransition } from "./.keyline/_generated/index.js";

const menu = css`
  transition: ${makeTransition(["opacity", "transform"], "fast", "enter")};
`;
```

## Arguments

| Argument     | Type                   | Description                       |
| ------------ | ---------------------- | --------------------------------- |
| `properties` | `string` or `string[]` | The CSS properties to transition  |
| `duration`   | `Token<"duration">`    | A duration from `motion.duration` |
| `easing`     | `Token<"easing">`      | An easing from `motion.easing`    |

## Output

```css
opacity var(--acme-duration-fast) var(--acme-easing-enter)
```

One entry per property, joined with commas. Under reduced motion the durations drop to 0.01ms,
so the transition stops: see [makeDuration](/guides/utils/makeduration#output).

## Values

`motion.duration` and `motion.easing`: see [makeDuration](/guides/utils/makeduration#values) and
[makeEasing](/guides/utils/makeeasing#values).

## Themes and dark mode

A theme can change the durations and easings. They don't change in dark mode.

## Checks

None of its own: see [makeEasing](/guides/utils/makeeasing#checks).

## Related

- [makeDuration](/guides/utils/makeduration) and [makeEasing](/guides/utils/makeeasing): the
  pieces, for keyframe animations.
