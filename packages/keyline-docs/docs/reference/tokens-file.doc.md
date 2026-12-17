---
title: Reference/Tokens File
---

# tokens.json

`.keyline/tokens.json` holds every value in your design system. When something's wrong, the
build validates it and stops with a message before writing anything. Your editor validates it
too, through `$schema`. Every section except `prefix` is optional.

| Key          | Default                                                                        | Read by                                        | In a theme      | Guide                                                       |
| ------------ | ------------------------------------------------------------------------------ | ---------------------------------------------- | --------------- | ----------------------------------------------------------- |
| `$schema`    | none; set it to `"./_generated/tokens.schema.json"`                            | your editor                                    | no              | [Project Structure](/guides/introduction/project-structure) |
| `prefix`     | required                                                                       | every CSS variable                             | no              | [Getting Started](/guides/introduction/getting-started)     |
| `base`       | `{ "fontSize": 16, "grid": 4, "gridCheck": "error", "contrastCheck": "warn" }` | `makeRem`, rem values, grid checks             | yes             | [makeRem](/guides/utils/makerem)                            |
| `color`      | `{ "palette": {} }`                                                            | `makeColor`, `makeLightDark`                   | yes             | [makeColor](/guides/utils/makecolor)                        |
| `semantic`   | `{}`                                                                           | `makeSemanticColor`                            | yes             | [makeSemanticColor](/guides/utils/makesemanticcolor)        |
| `space`      | `{ "steps": 10 }`                                                              | `makeSpace`                                    | no tokens added | [makeSpace](/guides/utils/makespace)                        |
| `size`       | `{}`                                                                           | `makeSize`                                     | yes             | [makeSize](/guides/utils/makesize)                          |
| `breakpoint` | `mobile` 480, `tablet` 768, `laptop` 1024, `desktop` 1280, `ultra-wide` 1536   | `makeResponsive`                               | no effect       | [makeResponsive](/guides/utils/makeresponsive)              |
| `container`  | `{ "names": [], "widths": {} }`                                                | `makeContainer`, `makeContainerQuery`          | no              | [makeContainerQuery](/guides/utils/makecontainerquery)      |
| `radius`     | `{}`                                                                           | `makeRadius`                                   | yes             | [makeRadius](/guides/utils/makeradius)                      |
| `layer`      | `[]`                                                                           | `makeLayer`                                    | no              | [makeLayer](/guides/utils/makelayer)                        |
| `motion`     | `{ "duration": {}, "easing": {} }`                                             | `makeDuration`, `makeEasing`, `makeTransition` | yes             | [makeTransition](/guides/utils/maketransition)              |
| `focusRing`  | none; `width` 2 and `offset` 2 when set                                        | `makeFocusRing`                                | yes             | [makeFocusRing](/guides/utils/makefocusring)                |
| `font`       | `{}`                                                                           | `makeFontFamily`, `makeFontWeight`             | yes             | [makeFontFamily](/guides/utils/makefontfamily)              |
| `text`       | `{}`                                                                           | `makeText`                                     | yes             | [makeText](/guides/utils/maketext)                          |
| `custom`     | `{}`                                                                           | your utils                                     | yes             | [Writing a Util](/guides/custom-utils/writing-a-util)       |
| `dark`       | none                                                                           | dark-mode colors                               | yes             | [Dark Mode](/guides/theming/dark-mode)                      |
| `themes`     | `{}`                                                                           | `data-theme`                                   | n/a             | [Themes](/guides/theming/themes)                            |

## Naming rules

- **Token names** - kebab-case (`primary-50`, `ultra-wide`, `icon-button`), since they become
  CSS variable names. That covers palette colors, roles, sizes, breakpoints, radii, layers,
  durations, easings, fonts, text styles and the names your utils return.
- **Theme names** - kebab-case too, and they can't be `default` since that's the top-level
  values.
- **Util names** - camelCase under `custom` (`dropShadow`), since they become
  `makeDropShadow`. Custom values can be strings or numbers.

## `base`

| Key             | Default   | What it is                                                                  |
| --------------- | --------- | --------------------------------------------------------------------------- |
| `fontSize`      | `16`      | The root font size in px: what `1rem` is                                    |
| `grid`          | `4`       | The grid in px: space steps, sizes and exact space values sit on it         |
| `gridCheck`     | `"error"` | What an off-grid value does: `"error"`, `"warn"` or `"off"`                 |
| `contrastCheck` | `"warn"`  | What low contrast (text or focus ring) does: `"error"`, `"warn"` or `"off"` |

The [Utils overview](/guides/utils/overview) walks through a complete file and links to every
util.
