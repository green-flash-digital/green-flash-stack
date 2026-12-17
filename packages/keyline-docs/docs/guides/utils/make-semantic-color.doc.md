---
title: Guides/Utils/makeSemanticColor
---

# makeSemanticColor

A color named by its job (`text`, `surface`, `interactive`) that switches with light and dark
mode.

```ts
makeSemanticColor("text"); // var(--acme-semantic-text)
makeSemanticColor("text", { opacity: 0.6 });
// color-mix(in oklch, var(--acme-semantic-text), transparent 40%)
```

|                       |                                                    |
| --------------------- | -------------------------------------------------- |
| **Signature**         | `makeSemanticColor(role, options?)`                |
| **Returns**           | A `var()` reference, or `color-mix()` with opacity |
| **Values**            | `semantic` in `tokens.json`                        |
| **Edit in Studio**    | Color → Roles                                      |
| **Follows themes**    | Yes                                                |
| **Follows dark mode** | Yes                                                |

## Usage

```ts
import { makeSemanticColor } from "./.keyline/_generated/index.js";

const card = css`
  background: ${makeSemanticColor("surface")};
  color: ${makeSemanticColor("text")};

  a {
    color: ${makeSemanticColor("interactive")};
  }
`;
```

Hard-coding `neutral-900` for text works right up until dark mode, a new theme or a re-brand
comes along. Use roles for the colors your UI reaches for over and over again. Components then
say what a color is for, and switching mode or theme never touches them.

## Arguments

| Argument          | Type                      | Description                                               |
| ----------------- | ------------------------- | --------------------------------------------------------- |
| `role`            | `Token<"semantic">`       | A role from `semantic`: `text`, `surface`, `interactive`. |
| `options.opacity` | `number` (0–1, default 1) | Below 1, the role is mixed with `transparent`.            |

A name that isn't a role is a type error.

## Output

```css
var(--acme-semantic-text)
color-mix(in oklch, var(--acme-semantic-text), transparent 40%)
```

Each role's variable holds a `light-dark()` of its two palette colors, so it follows the
`color-scheme` of the element it's used in:

```css
--acme-semantic-text: light-dark(var(--acme-color-neutral-900), var(--acme-color-neutral-50));
```

## Values

```json
{
  "semantic": {
    "surface": { "light": "background", "dark": "neutral-900" },
    "text": { "light": "neutral-900", "dark": "neutral-50", "on": "surface" },
    "interactive": { "light": "primary-700", "dark": "primary-300", "on": "surface" }
  }
}
```

| Field   | Default  | Description                                                                       |
| ------- | -------- | --------------------------------------------------------------------------------- |
| `light` | required | The palette color in light mode                                                   |
| `dark`  | required | The palette color in dark mode                                                    |
| `on`    | none     | The role this one is drawn on (`text` on `surface`). Turns on the contrast check. |

`semantic` defaults to `{}`. Roles that something else is drawn `on` are your **surfaces**, and
the focus ring is checked against each of them.

## Themes and dark mode

A theme can point a role at other colors. Dark mode is built right in, since every role already
has a dark color and the palette's own `dark` values apply too. Set `color-scheme: light dark` on a
containing element to switch. See [Dark Mode](/guides/theming/dark-mode).

## Checks

| Check                    | Level                | When                                                          |
| ------------------------ | -------------------- | ------------------------------------------------------------- |
| `semantic-unknown-color` | error                | `light` or `dark` names a color that isn't in the palette     |
| `semantic-unknown-role`  | error                | `on` names a role that doesn't exist                          |
| `semantic-contrast`      | `base.contrastCheck` | A role and its `on` are under 4.5:1 (WCAG AA), in either mode |

`base.contrastCheck` is `"warn"` by default. Set it to `"error"` to make low contrast fail the
build:

```json
"base": { "contrastCheck": "error" }
```

```
semantic.interactive: light mode: interactive (primary-600) on surface (background) is 4.4:1; text needs 4.5:1 (WCAG AA). Fix the color, or set base.contrastCheck to "warn".
```

Studio takes it a step further and checks every role against every surface, so even pairs nobody
declared still show up.

## Related

- [makeColor](/guides/utils/makecolor) - the palette roles point at
- [makeLightDark](/guides/utils/makelightdark) - a one-off pair that isn't worth a role
- [makeFocusRing](/guides/utils/makefocusring) - checked against your surfaces
