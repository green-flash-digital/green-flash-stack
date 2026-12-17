---
title: Guides/Theming/Dark Mode
---

# Dark Mode

Dark mode is usually where a design system shows its cracks: a hard-coded white here, a
missing override there, and text that disappears the moment someone switches modes. In keyline,
dark mode changes **colors only**, and you put the colors that differ under `dark`:

```json
{
  "color": {
    "palette": {
      "background": { "hex": "#ffffff" },
      "surface": { "hex": "#f8fafc" }
    }
  },
  "dark": {
    "color": {
      "palette": {
        "background": { "hex": "#0b0b0f" },
        "surface": { "hex": "#16161d" }
      }
    }
  }
}
```

Each color that differs is written as CSS `light-dark()`:

```css
--acme-color-background: light-dark(oklch(1 0 0), oklch(0.1515 0.0085 285.36));
```

`makeColor("background")` doesn't change at all. The variable picks its light or dark value
from the element's `color-scheme`.

## Turning it on

`light-dark()` follows `color-scheme`, so set it on your root element (or any element really):

```css
:root {
  color-scheme: light dark; /* follow the visitor's OS setting */
}
```

```css
:root {
  color-scheme: dark; /* always dark */
}

[data-mode="light"] {
  color-scheme: light; /* or switch with your own attribute */
}
```

`light-dark()` works in Chrome 123+, Firefox 120+ and Safari 17.5+.

## Semantic roles

[Semantic colors](/guides/utils/makesemanticcolor) already pick a color for each mode, so they
switch with `color-scheme` too. Between the `dark` palette overrides and roles, most components
never have to mention dark mode at all.

## Why colors only

Dark mode is built on `light-dark()`, which only takes colors. Spacing, type and radii stay
the same in both modes. If the whole look needs to change (rounder corners, another typeface,
etc...) that's a [theme](/guides/theming/themes), and a theme can have its own dark colors.

## Themes and dark mode together

A theme can set its own `dark` colors:

```json
{
  "themes": {
    "glass": {
      "color": { "palette": { "primary": { "hue": 210 } } },
      "dark": { "color": { "palette": { "surface": { "hex": "#1e2433" } } } }
    }
  }
}
```

Colors are worked out in layers, and each layer only changes what it sets:

1. the top-level values
2. the top-level `dark`
3. the theme
4. the theme's `dark`

So in dark mode, `glass` uses the top-level dark colors except for `surface`, which it sets
itself. If a theme changes a color without giving it a `dark` value, that color is used in both
modes. For example, glass's primary hue applies in light and dark.

## Checks in both modes

Contrast checks for semantic roles and the focus ring run in both light and dark mode, in
every theme. A warning tells you which mode failed:

```
semantic.text: dark mode: text (neutral-300) on surface (neutral-900) is 3.9:1; text needs 4.5:1 (WCAG AA).
```

[Keyline Studio](/guides/studio/editing-saving#light-and-dark-mode) previews both modes, side
by side wherever it helps.
