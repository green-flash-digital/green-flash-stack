---
title: Guides/Theming/Themes
---

# Themes

Re-branding, a white-label client, a second product line... at some point most design systems
need more than one look. Historically that means a second copy of every value and a lot of
hoping the two stay in sync.

In keyline, the top-level values in `tokens.json` are the **default** theme. A theme under
`themes` only lists what it changes, and everything else comes from the default.

```json
{
  "color": { "palette": { "primary": { "hue": 172, "variants": 10 } } },
  "radius": { "md": 8, "lg": 12 },
  "font": { "sans": { "name": "Source Sans 3", "weights": ["regular", "bold"] } },
  "themes": {
    "glass": {
      "color": { "palette": { "primary": { "hue": 210 } } },
      "radius": { "md": 16, "lg": 24 },
      "font": { "sans": { "name": "Inter" } }
    }
  }
}
```

`glass` changes the primary hue, rounds the corners a bit more and swaps the typeface. Every
other value (and every variant of `primary`) still exists in `glass`, either with the default's
values or ones worked out from its own.

## Switching themes

Set `data-theme` on any element and everything inside of it uses that theme:

```html
<html data-theme="glass">
  …
</html>
```

```html
<section data-theme="glass">
  <!-- only this section uses glass -->
</section>
```

Your utils don't change at all. `makeColor("primary")` is always `var(--acme-color-primary)`
and the theme just changes what that variable holds.

For a theme switcher, import the list of themes and their type:

```ts
import { themes, type Theme } from "./.keyline/_generated/index.js";

themes; // ["default", "glass"]

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
```

## Themes can only change values

Every theme has to produce exactly the same tokens as the default. A theme can make `primary` a
different blue, but it can't add a color, drop a variant or add a space step. If it tries to,
the build stops:

```
themes.glass: adds space tokens the default doesn't have: "44-px", "44-rem", "48-px", "48-rem". Themes change values, not tokens.
```

This is what lets every util work in every theme. If a call type-checks, it's valid in every
theme. To add a token, add it at the top level and give it a theme value wherever it needs
one.

## What a theme can change

| Section                                                                                        | In a theme                                                                   |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `color`, `semantic`, `radius`, `motion`, `focusRing`, `font`, `text`, `size`, `base`, `custom` | Yes, value by value                                                          |
| `dark`                                                                                         | Yes: the theme's own dark colors. See [Dark Mode](/guides/theming/dark-mode) |
| `space`                                                                                        | Only in ways that keep the same steps, which in practice means not at all    |
| `breakpoint`                                                                                   | Don't: media queries always use the default's widths                         |
| `prefix`, `container`, `layer`                                                                 | No: they're the same in every theme                                          |

Breakpoints and container widths are written straight into media and container queries,
which can't use CSS variables. The prefix and the layer order are part of the token names and
the stacking order that everything else relies on, so those stay fixed too.

## The CSS it makes

`root.css` holds the default on `:root` and `[data-theme="default"]`, followed by a block for
each theme with only what changes:

```css
[data-theme="glass"] {
  --acme-color-primary-50: oklch(0.9492 0.0769 195.91);
  /* … every primary variant … */
  --acme-color-primary: oklch(0.6635 0.1163 213.45);
  --acme-semantic-interactive: light-dark(
    var(--acme-color-primary-700),
    var(--acme-color-primary-300)
  );
  /* … every other value built from variables: roles, text styles, the focus ring … */
}
```

Values built from other variables, like semantic roles and text styles, are repeated in each
theme's block. CSS resolves `var()` wherever a variable is defined, so repeating them is what
makes `interactive` pick up glass's primary instead of the default one.

## Shipping one theme

The build also writes `_generated/themes/<name>.css`, which holds one theme's complete values
on `:root`. If an app only ever uses one theme, it can import that file instead of
`root.css`:

```ts
import "./.keyline/_generated/themes/glass.css";
```

## Checks run per theme

Grid, contrast and your own utils' checks run for every theme, in both light and dark mode. A
problem is reported exactly where it is (`themes.glass.semantic.text`), and a problem the
default already has isn't repeated for every theme.

To edit themes visually with their values side by side, use
[Keyline Studio](/guides/studio/editing-saving#themes).
