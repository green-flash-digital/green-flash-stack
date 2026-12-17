---
title: Guides/Theming/Themes
---

# Themes

The top-level values in `tokens.json` are the **default** theme. A theme under `themes` lists
only what it changes; everything else comes from the default.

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

`glass` changes the primary hue, rounds the corners more and swaps the typeface. Every other
value, and every variant of `primary`, still exists in `glass`, with the default's values or
ones worked out from its own.

## Switching themes

Set `data-theme` on any element, and everything inside it uses that theme:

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

Your utils don't change. `makeColor("primary")` is always `var(--acme-color-primary)`; the
theme changes what the variable holds.

For a theme switcher, import the list of themes and their type:

```ts
import { themes, type Theme } from "./.keyline/_generated/index.js";

themes; // ["default", "glass"]

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
```

## Themes change values, not tokens

Every theme must produce exactly the default's tokens. A theme can make `primary` a different
blue, but it can't add a color, drop a variant or add a space step. If it would, the build
stops:

```
themes.glass: adds space tokens the default doesn't have: "44-px", "44-rem", "48-px", "48-rem". Themes change values, not tokens.
```

That's what lets every util work in every theme: a call that type-checks is valid everywhere.
To add a token, add it at the top level, and give it a theme value where it needs one.

## What a theme can change

| Section                                                                                        | In a theme                                                                   |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `color`, `semantic`, `radius`, `motion`, `focusRing`, `font`, `text`, `size`, `base`, `custom` | Yes, value by value                                                          |
| `dark`                                                                                         | Yes: the theme's own dark colors. See [Dark Mode](/guides/theming/dark-mode) |
| `space`                                                                                        | Only in ways that keep the same steps, which in practice means not at all    |
| `breakpoint`                                                                                   | Don't: media queries always use the default's widths                         |
| `prefix`, `container`, `layer`                                                                 | No: they're the same in every theme                                          |

Breakpoints and container widths are written into media and container queries, which can't
use CSS variables. The prefix and the layer order are part of the token names and the stacking
order everything relies on.

## The CSS it makes

`root.css` holds the default on `:root` and `[data-theme="default"]`, then a block per theme
with only what changes:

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

Values built from other variables, such as semantic roles and text styles, are repeated in each
theme's block. CSS resolves `var()` where a variable is defined, so repeating them is what makes
`interactive` pick up glass's primary rather than the default's.

## Shipping one theme

The build also writes `_generated/themes/<name>.css`: one theme's complete values, on
`:root`. An app that only ever uses one theme can import that file instead of `root.css`:

```ts
import "./.keyline/_generated/themes/glass.css";
```

## Checks run per theme

Grid, contrast and your own utils' checks run for every theme, in light and dark mode. A
problem is reported where it is (`themes.glass.semantic.text`), and a problem the default
already has isn't repeated for each theme.

To edit themes visually, with their values side by side, use
[Keyline Studio](/guides/studio/editing-saving#themes).
