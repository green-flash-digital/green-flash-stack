---
title: Guides/Utils/makeDuration
---

# makeDuration

A duration for transitions and animations, which stops under reduced motion.

```ts
makeDuration("base"); // var(--acme-duration-base)
```

|                       |                                    |
| --------------------- | ---------------------------------- |
| **Signature**         | `makeDuration(duration)`           |
| **Returns**           | A `var()` reference                |
| **Values**            | `motion.duration` in `tokens.json` |
| **Edit in Studio**    | Motion                             |
| **Follows themes**    | Yes                                |
| **Follows dark mode** | No                                 |

## Usage

```ts
import { makeDuration, makeEasing } from "./.keyline/_generated/index.js";

const fadeIn = css`
  animation: fade-in ${makeDuration("slow")} ${makeEasing("enter")};
`;
```

For transitions, [makeTransition](/guides/utils/maketransition) puts the pieces together.

## Arguments

| Argument   | Type                | Description                       |
| ---------- | ------------------- | --------------------------------- |
| `duration` | `Token<"duration">` | A duration from `motion.duration` |

## Output

```css
var(--acme-duration-base) /* 200ms */
```

When someone has asked their system for reduced motion, `root.css` drops every duration to
0.01ms, so anything built with it stops moving, fades included:

```css
@media (prefers-reduced-motion: reduce) {
  :root,
  [data-theme] {
    --acme-duration-base: 0.01ms;
  }
}
```

It's 0.01ms rather than 0, so `transitionend` and `animationend` still fire.

## Values

```json
{ "motion": { "duration": { "fast": 120, "base": 200, "slow": 320 } } }
```

| Field             | Default | Description              |
| ----------------- | ------- | ------------------------ |
| `motion.duration` | `{}`    | Durations by name, in ms |

## Themes and dark mode

A theme can change any duration. Durations don't change in dark mode.

## Checks

None.

## Related

- [makeEasing](/guides/utils/makeeasing): how the motion speeds up and slows down.
- [makeTransition](/guides/utils/maketransition): a whole `transition` value.
