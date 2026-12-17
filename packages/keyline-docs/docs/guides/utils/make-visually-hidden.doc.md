---
title: Guides/Utils/makeVisuallyHidden
---

# makeVisuallyHidden

Hides an element on screen while keeping it available to screen readers.

```ts
makeVisuallyHidden();
// clip-path: inset(100%); clip: rect(1px, 1px, 1px, 1px); height: 1px; overflow: hidden; …
```

|                       |                                |
| --------------------- | ------------------------------ |
| **Signature**         | `makeVisuallyHidden(options?)` |
| **Returns**           | Declarations                   |
| **Values**            | None                           |
| **Edit in Studio**    | None                           |
| **Follows themes**    | No                             |
| **Follows dark mode** | No                             |

## Usage

```ts
import { makeVisuallyHidden } from "./.keyline/_generated/index.js";

const srOnly = css`
  ${makeVisuallyHidden()}
`;

const skipLink = css`
  ${makeVisuallyHidden({ focusable: true })}
`;
```

Use it for labels a design leaves out or text that explains an icon.

## Arguments

| Argument            | Type                      | Description                                                                                  |
| ------------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| `options.focusable` | `boolean` (default false) | Show it again while it, or anything inside it, has focus, as a "Skip to content" link should |

## Output

```css
clip-path: inset(100%);
clip: rect(1px, 1px, 1px, 1px);
height: 1px;
overflow: hidden;
position: absolute;
white-space: nowrap;
width: 1px;
```

With `focusable: true` you get the same thing, inside `&:not(:focus):not(:focus-within) { … }`,
so use it in a library that supports nesting.

## Values

None.

## Themes and dark mode

Neither. It's fixed CSS.

## Checks

None.

## Related

- [makeReset](/guides/utils/makereset) - the other fixed-CSS helper
- [makeFocusRing](/guides/utils/makefocusring) - what a focusable skip link shows
