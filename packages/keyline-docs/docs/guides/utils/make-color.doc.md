---
title: Guides/Utils/makeColor
---

# makeColor

A color from your palette, optionally see-through.

```ts
makeColor("primary"); // var(--acme-color-primary)
makeColor("primary-300", { opacity: 0.5 });
// color-mix(in oklch, var(--acme-color-primary-300), transparent 50%)
```

|                       |                                                    |
| --------------------- | -------------------------------------------------- |
| **Signature**         | `makeColor(color, options?)`                       |
| **Returns**           | A `var()` reference, or `color-mix()` with opacity |
| **Values**            | `color` in `tokens.json`                           |
| **Edit in Studio**    | Color → Palette                                    |
| **Follows themes**    | Yes                                                |
| **Follows dark mode** | Yes                                                |

## Usage

```ts
import { makeColor } from "./.keyline/_generated/index.js";

const badge = css`
  color: ${makeColor("primary-700")};
  background: ${makeColor("primary", { opacity: 0.1 })};
  border: 1px solid ${makeColor("primary", { opacity: 0.3 })};
`;
```

## Arguments

| Argument          | Type                      | Description                                                                       |
| ----------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `color`           | `Token<"color">`          | A palette color or one of its variants: `primary`, `primary-300`, `accent-light`. |
| `options.opacity` | `number` (0–1, default 1) | Below 1, the color is mixed with `transparent`. `0.5` is half see-through.        |

A name that isn't in your palette is a type error.

## Output

Without `opacity` you get the color's CSS variable. With it, you get a `color-mix()` of that
variable, so a see-through color still follows themes and dark mode:

```css
var(--acme-color-primary-300)
color-mix(in oklch, var(--acme-color-primary-300), transparent 50%)
```

## Values

```json
{
  "color": {
    "vibe": { "type": "jewel", "lightness": 0.65, "chroma": 0.14 },
    "palette": {
      "primary": { "hue": 172, "variants": 10 },
      "neutral": { "hex": "#64748b", "variants": { "dark": "#0f172a", "light": "#f1f5f9" } },
      "accent": { "hex": "#7c3aed", "variants": ["light", "dark"] }
    }
  }
}
```

| Field           | Default | Description                                                                    |
| --------------- | ------- | ------------------------------------------------------------------------------ |
| `color.palette` | `{}`    | Colors by name, each defined by `hue` or by `hex`, with optional `variants`    |
| `color.vibe`    | none    | The lightness and chroma every `hue` color shares. Required if one uses `hue`. |

### By hue or by hex

- **`hue`** (0–360 degrees) takes its lightness and chroma from the vibe, so every hue color
  sits at the same intensity. Change the vibe and the whole palette moves together.
- **`hex`** is for colors you already have, like a brand color. Hex colors ignore the vibe.

Either way, colors are written as `oklch()`, so lighter and darker variants keep their hue
instead of drifting toward gray.

### The vibe

| `type`        | Lightness  | Chroma      | Feel            |
| ------------- | ---------- | ----------- | --------------- |
| `jewel`       | 0.4 – 0.65 | 0.14 – 0.22 | Rich, saturated |
| `pastel`      | 0.8 – 0.92 | 0.04 – 0.1  | Light, soft     |
| `earth`       | 0.4 – 0.65 | 0.05 – 0.1  | Muted, natural  |
| `neutral`     | 0.5 – 0.9  | 0 – 0.02    | Nearly gray     |
| `fluorescent` | 0.75 – 0.9 | 0.22 – 0.28 | Bright, loud    |

### Variants

| `variants`                                             | Tokens                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| a number: `10`                                         | `primary-50`, `primary-100` … `primary-900`, light to dark |
| names: `["light", "dark"]`                             | `accent-light`, `accent-dark`, light to dark               |
| hex by name (hex colors only): `{ "dark": "#0f172a" }` | exactly those, with exactly those values                   |
| `0` (the default)                                      | none                                                       |

The color itself is always a token too, with no suffix (`primary`).

## Themes and dark mode

A theme can change any palette value, and `dark` can give any color its own dark-mode value:

```json
{
  "dark": { "color": { "palette": { "neutral": { "hex": "#94a3b8" } } } },
  "themes": { "glass": { "color": { "palette": { "primary": { "hue": 210 } } } } }
}
```

A color that differs in dark mode is written as `light-dark()`. Themes can't add or remove
colors or variants, only change their values. See [Themes](/guides/theming/themes) and [Dark
Mode](/guides/theming/dark-mode).

## Checks

| Check            | Level | When                                                                |
| ---------------- | ----- | ------------------------------------------------------------------- |
| `tokens-invalid` | error | A color uses `hue` and there's no `vibe`; a variant is named `base` |

Studio grades every color for contrast as you edit, and the build checks contrast through
[makeSemanticColor](/guides/utils/makesemanticcolor) roles.

## Related

- [makeSemanticColor](/guides/utils/makesemanticcolor) - name colors by job (`text`, `surface`),
  per mode
- [makeLightDark](/guides/utils/makelightdark) - a one-off light and dark pair
