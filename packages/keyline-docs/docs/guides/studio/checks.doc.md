---
title: Guides/Studio/Checks
---

# Checks

Studio runs the same checks as `keyline build` as you type, and adds accessibility checks that
you can only really see on screen: contrast at real text sizes, tap target sizes, text that
grows with the browser's settings, etc... Every check runs for the selected theme, in both
light and dark mode.

## Where problems show

Studio reports two kinds of result:

- **Build problems** - what `keyline build` itself reports, like an off-grid size, a role that
  fails contrast or a theme that adds a token. These show up next to the field that causes them
  and in the **problem count in the top bar**. Open it to see the list and pick one to go
  straight to its field. Errors stop you from saving, warnings don't.
- **Advice** - accessibility guidance that only Studio shows, like text that's a little small
  for body copy or a button under the 44px enhanced target size. It shows up in the previews
  and on the Overview, but it isn't counted in the top bar and never stops a save. A system can
  say **No problems** in the top bar and still have advice worth reading.

**The Overview** brings both together for the whole system: every check, grouped by section and
sorted worst first, with what passed as well as what didn't.

![The Overview: every check for the default theme, grouped by section](/studio/overview.png)

Fields with more to say have an info icon next to their label. Hover or focus it for an
explanation, like what the prefix is for or how variants are named.

## What's checked

| Section         | Checks                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Foundations** | Text sized in rem, so it grows with the browser's text size (WCAG 1.4.4)                                                                       |
| **Color**       | Each color's contrast against a background you pick, at a text size and weight you pick: AA, AAA, and 3:1 for UI (WCAG 2.2)                    |
| **Roles**       | Each role against what it's drawn on (`on`) in both modes, at least 4.5:1 (WCAG AA)                                                            |
| **Type**        | Each text style's contrast at its own size and weight; its size, line height and tracking; whether its font loaded; text spacing (WCAG 1.4.12) |
| **Space**       | Every step on the grid                                                                                                                         |
| **Sizes**       | Each size as a tap target: 24px minimum (WCAG 2.5.8, AA), 44px enhanced (2.5.5, AAA); values on the grid                                       |
| **Breakpoints** | Which layout people get at 400% zoom (WCAG 1.4.10)                                                                                             |
| **Focus**       | The ring at least 3:1 against every surface (WCAG 1.4.11) and at least 2px wide (2.4.13)                                                       |

The build's own checks run here too, along with any that your utils define with `check`. See
[The Build](/reference/the-build) reference for the full list.

## Checking a theme

Pick a theme in the top bar and the Overview and every preview check that theme's values. A
problem the default already has isn't repeated for each theme, so a theme's list only shows
what the theme itself changed.
