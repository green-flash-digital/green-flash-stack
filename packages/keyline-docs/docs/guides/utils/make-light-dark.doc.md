---
title: Guides/Utils/makeLightDark
---

# makeLightDark

A typed CSS `light-dark()`: one palette color in light mode, another in dark mode.

```ts
makeLightDark("neutral-50", "neutral-900");
// light-dark(var(--acme-color-neutral-50), var(--acme-color-neutral-900))
```

|                       |                              |
| --------------------- | ---------------------------- |
| **Signature**         | `makeLightDark(light, dark)` |
| **Returns**           | A `light-dark()` value       |
| **Values**            | `color` in `tokens.json`     |
| **Edit in Studio**    | Color → Palette              |
| **Follows themes**    | Yes                          |
| **Follows dark mode** | Yes                          |

## Usage

```ts
import { makeLightDark } from "./.keyline/_generated/index.js";

const tooltip = css`
  background: ${makeLightDark("neutral-900", "neutral-50")};
  color: ${makeLightDark("neutral-50", "neutral-900")};
`;
```

For colors you use again and again, such as text and surfaces, prefer a
[semantic role](/guides/utils/makesemanticcolor): it's named, and checked for contrast.

## Arguments

| Argument | Type                                       | Description             |
| -------- | ------------------------------------------ | ----------------------- |
| `light`  | `Token<"color">` or `[color, { opacity }]` | The color in light mode |
| `dark`   | `Token<"color">` or `[color, { opacity }]` | The color in dark mode  |

Pass a pair to make one side see-through:

```ts
makeLightDark("neutral-50", ["neutral-900", { opacity: 0.8 }]);
// light-dark(var(--acme-color-neutral-50), color-mix(in oklch, var(--acme-color-neutral-900), transparent 20%))
```

## Output

```css
light-dark(var(--acme-color-neutral-50), var(--acme-color-neutral-900))
```

`light-dark()` picks a side from the element's `color-scheme`, so set `color-scheme: light dark`
on a containing element. It works in Chrome 123+, Firefox 120+ and Safari 17.5+.

## Values

The palette, as for [makeColor](/guides/utils/makecolor#values). `makeLightDark` has no values of
its own.

## Themes and dark mode

Both sides are palette variables, so they follow themes, and any `dark` value a color has. The
switch between the two sides is the dark mode itself.

## Checks

None. The pair isn't checked for contrast; a [semantic role](/guides/utils/makesemanticcolor)
with `on` is.

## Related

- [makeSemanticColor](/guides/utils/makesemanticcolor): named, checked light and dark pairs.
- [makeColor](/guides/utils/makecolor): one palette color.
