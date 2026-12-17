---
title: Guides/Utils/Overview
---

# Utils Overview

Every value in your design system lives in `.keyline/tokens.json`, and each section feeds one or
more built-in utils. Every util has its own page and they all follow the same format: what it
returns, its arguments, its output, the values it reads, how it behaves in themes and dark mode
and what the build checks.

| Topic               | `tokens.json`  | Utils                                                                                                                              | Studio          |
| ------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **Color**           | `color`        | [makeColor](/guides/utils/makecolor), [makeLightDark](/guides/utils/makelightdark)                                                 | Color → Palette |
| **Semantic colors** | `semantic`     | [makeSemanticColor](/guides/utils/makesemanticcolor)                                                                               | Color → Roles   |
| **Space**           | `space`        | [makeSpace](/guides/utils/makespace)                                                                                               | Space           |
| **Sizes**           | `size`         | [makeSize](/guides/utils/makesize)                                                                                                 | Sizes           |
| **Units**           | `base`         | [makeRem](/guides/utils/makerem), [makePx](/guides/utils/makepx)                                                                   | Foundations     |
| **Typography**      | `font`, `text` | [makeFontFamily](/guides/utils/makefontfamily), [makeFontWeight](/guides/utils/makefontweight), [makeText](/guides/utils/maketext) | Type            |
| **Breakpoints**     | `breakpoint`   | [makeResponsive](/guides/utils/makeresponsive)                                                                                     | Breakpoints     |
| **Containers**      | `container`    | [makeContainer](/guides/utils/makecontainer), [makeContainerQuery](/guides/utils/makecontainerquery)                               | Containers      |
| **Radius**          | `radius`       | [makeRadius](/guides/utils/makeradius)                                                                                             | Radius          |
| **Layers**          | `layer`        | [makeLayer](/guides/utils/makelayer)                                                                                               | Layers          |
| **Motion**          | `motion`       | [makeDuration](/guides/utils/makeduration), [makeEasing](/guides/utils/makeeasing), [makeTransition](/guides/utils/maketransition) | Motion          |
| **Focus**           | `focusRing`    | [makeFocusRing](/guides/utils/makefocusring)                                                                                       | Focus           |
| **Helpers**         | none           | [makeReset](/guides/utils/makereset), [makeVisuallyHidden](/guides/utils/makevisuallyhidden)                                       | none            |
| **Your own**        | `custom`       | [Writing a Util](/guides/custom-utils/writing-a-util)                                                                              | none            |

Themes and dark mode apply to every section. See [Themes](/guides/theming/themes) and
[Dark Mode](/guides/theming/dark-mode).

## A complete tokens.json

Every section is optional and anything you leave out gets its default, so this is actually a
complete `tokens.json`:

```json
{
  "$schema": "./_generated/tokens.schema.json",
  "prefix": "acme"
}
```

## `$schema`

Points your editor at `_generated/tokens.schema.json`, which the build writes for whatever
keyline version you have installed. Your editor then validates and autocompletes the file,
including choices that depend on your own values like the fonts a text style can use and the
weights each font is loaded in. The build warns you if it's missing.

## `prefix`

Starts every CSS variable keyline writes, so they never clash with anyone else's:

```json
{ "prefix": "acme" }
```

```css
--acme-color-primary: oklch(0.6565 0.1298 170.09);
--acme-space-16-rem: 1rem;
```

It's required, it has to be kebab-case and it's the same in every theme.

## `base`

| Field       | Default   | What it does                                                                                                                                                   |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fontSize`  | `16`      | The root font size in px. Every rem value is px ÷ `fontSize`. Leave it at 16 unless your app sets another.                                                     |
| `grid`      | `4`       | The baseline grid in px. Space steps are multiples of it, and sizes and exact space values are checked against it. 4 suits dense tools; 8 suits roomier sites. |
| `gridCheck` | `"error"` | What happens when a value isn't on the grid: `"error"` fails the build, `"warn"` only warns, `"off"` skips the check.                                          |

## Names

- **Token names** - kebab-case (`primary-50`, `ultra-wide`), since they become part of CSS
  variable names.
- **Util names under `custom`** - camelCase (`dropShadow`), since they become function names
  (`makeDropShadow`).

The build rejects anything else, along with a message telling you which name and why.

## When the build stops

`keyline build` checks `tokens.json` before writing anything:

- **Errors** - stop the build. A value that doesn't match the schema, a text style using a
  font that doesn't exist, a value off the grid (unless `gridCheck` says otherwise) or a theme
  that adds or drops a token.
- **Warnings** - let the build continue. Contrast that fails WCAG in one mode (unless
  `contrastCheck` is `"error"`), a thin focus ring or a missing `$schema`.

Either way, every message tells you exactly where the problem is (`semantic.text`,
`themes.glass.radius.md`) and what to do about it.
