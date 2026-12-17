---
title: Guides/Utils/makeFocusRing
---

# makeFocusRing

The focus ring keyboard users follow, as an outline.

```ts
makeFocusRing();
// outline: var(--acme-focus-ring-width) solid var(--acme-focus-ring-color);
// outline-offset: var(--acme-focus-ring-offset);
```

|                       |                               |
| --------------------- | ----------------------------- |
| **Signature**         | `makeFocusRing(options?)`     |
| **Returns**           | Two declarations              |
| **Values**            | `focusRing` in `tokens.json`  |
| **Edit in Studio**    | Focus                         |
| **Follows themes**    | Yes                           |
| **Follows dark mode** | Yes, when its color is a role |

## Usage

```ts
import { makeFocusRing } from "./.keyline/_generated/index.js";

const button = css`
  &:focus-visible {
    ${makeFocusRing()}
  }
`;
```

Use `:focus-visible` (not `:focus`) so the ring shows up for keyboard users without appearing on
every mouse click.

## Arguments

| Argument        | Type                      | Description                                                                                       |
| --------------- | ------------------------- | ------------------------------------------------------------------------------------------------- |
| `options.inset` | `boolean` (default false) | Draw the ring inside the element, for ones a container clips (`overflow: hidden`, rows in a list) |

## Output

```css
outline: var(--acme-focus-ring-width) solid var(--acme-focus-ring-color);
outline-offset: var(--acme-focus-ring-offset);
```

With `inset: true`:

```css
outline: var(--acme-focus-ring-width) solid var(--acme-focus-ring-color);
outline-offset: calc(-1 * (var(--acme-focus-ring-width) + var(--acme-focus-ring-offset)));
```

It's an outline instead of a box-shadow, so it follows `border-radius`, takes up no space and
still shows in forced-colors mode (Windows High Contrast) where box-shadow rings disappear.

## Values

```json
{ "focusRing": { "color": "interactive", "width": 2, "offset": 2 } }
```

| Field    | Default  | Description                                                        |
| -------- | -------- | ------------------------------------------------------------------ |
| `color`  | required | A semantic role (so the ring follows dark mode) or a palette color |
| `width`  | `2`      | Thickness in px                                                    |
| `offset` | `2`      | The gap between the element and the ring, in px                    |

`focusRing` itself is optional, but `makeFocusRing()` throws without it.

## Themes and dark mode

A theme can change the ring. If its color is a role, it switches with dark mode too.

## Checks

| Check                      | Level                | When                                                             |
| -------------------------- | -------------------- | ---------------------------------------------------------------- |
| `focus-ring-unknown-color` | error                | `color` isn't a role or a palette color                          |
| `focus-ring-contrast`      | `base.contrastCheck` | Under 3:1 against any surface role, in either mode (WCAG 1.4.11) |
| `focus-ring-thin`          | warning              | Thinner than 2px (WCAG 2.4.13)                                   |

`base.contrastCheck` is `"warn"` by default. Set it to `"error"` to make a faint ring fail the
build.

Surfaces are the roles something else is drawn `on`. See
[makeSemanticColor](/guides/utils/makesemanticcolor#values).

## Related

- [makeSemanticColor](/guides/utils/makesemanticcolor) - the role the ring uses
- [makeLayer](/guides/utils/makelayer) - a sticky layer can cover a focused element
