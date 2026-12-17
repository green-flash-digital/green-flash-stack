---
title: Guides/Studio/Keyline Studio
---

# Keyline Studio

Picking design tokens in a JSON file is a lot like picking paint colors from the names on the
can. You don't really know what you've got until you see it, and you definitely don't know if
it passes contrast.

Keyline Studio is a local editor for `tokens.json`. Each section of your design system gets a
form on the left and a preview on the right that shows what those values actually make: color
cards, type specimens, buttons at your sizes, a container you can resize, etc... Every preview
is drawn with the CSS your build produces, so what you see is exactly what your app gets.

Studio edits the same `tokens.json` you'd edit by hand. There's no separate format and nothing
to import or export. Open it, change things, hit save and your app's `.keyline/_generated/` and
types update.

## Start it

From anywhere inside a keyline project:

```sh
npx keyline studio
```

It opens on [localhost:5700](http://localhost:5700). Use `--port` (or `-p`) for a
different port:

```sh
npx keyline studio --port 5800
```

Studio looks for `.keyline/tokens.json` in the current directory and then in each parent,
and opens the first one it finds. If there isn't one, run `keyline init` first.

> Studio only runs on your machine. Nothing is uploaded and there's no account.

## The layout

- **The sidebar** lists the sections, in the order you'd usually work through them. Collapse
  it to give the preview more room and Studio remembers the choice.
- **The editor** (left) holds one section's values. Sections with lots of items, like colors
  or text styles, show a list. Pick an item to edit it and the preview scrolls right to it.
- **The preview** (right) shows the section's values in use. Click something in the preview
  to select it in the editor.
- **The top bar** shows the file you're editing, the theme and mode switches, the problem
  count, the save status and **Save**.

## Sections

Studio's sidebar lists these in order, starting with the Overview and then the foundations
that everything else builds on.

### Overview

![The Overview: every check for the selected theme, worst first](/studio/overview.png)

There's nothing to edit here. The Overview gathers every check for the selected theme, in light
and dark mode, sorted worst first. Each one links to the section and item where you'd fix it. See
[Checks](/guides/studio/checks).

### Foundations

![Foundations: the prefix, root font size and grid, with text sizes and grid checks in the preview](/studio/foundations.png)

**Edit** the prefix, the root font size (what `1rem` is) and the grid, plus what the build does
with values that are off the grid or contrast that's too low (fail, warn or don't check).

**The preview** shows:

- **Text size** - every text style and size in px and rem, at the browser's default text size,
  large (20px) and very large (24px). That's what people who bump up their browser's text size
  actually get.
- **Grid** - every value checked against the grid, then how many would be off it on other grids,
  so you can see what changing it would cost.
- **Prefix** - a sample of the CSS variables the build writes with your prefix.

### Color: Palette

![Color, Palette tab: the vibe and the palette on the left, every color graded for contrast on the right](/studio/color-palette.png)

**Edit** the vibe (the type, lightness and chroma that hue-based colors share) and the palette.
Add colors by hue or by hex and set their variants. The dot beside each color shows whether it
has a problem.

**The preview** shows every color and variant as a card, graded for contrast against a
background you pick, at a text size and weight you pick. The summary says how many pass for text
and for borders and icons (3:1). Turn on dark mode in the top bar to edit and check the
[dark colors](/guides/theming/dark-mode):

![The palette in dark mode](/studio/color-palette-dark.png)

### Color: Roles

![Color, Roles tab: each role's light and dark color and what it's drawn on, with every pair graded](/studio/color-roles.png)

**Edit** [semantic roles](/guides/utils/makesemanticcolor): each role's palette color in light and
dark mode, and **On**, the role it's drawn on. A role with **On** set is checked for contrast. One
without it isn't, and the editor tells you so.

**The preview** shows each declared pair (text on surface, muted on surface) as sample text, a
button and an icon, with its contrast ratio and whether it passes AA, AAA and 3:1 for UI. Set the
text size and weight at the top, or tick **Light and dark side by side** to check both modes at
once.

### Type

![Type: fonts and text styles on the left, a specimen of each style on the right](/studio/type.png)

**Edit** fonts by the job they do (`sans`, `mono`), each with its typeface, fallback and the
weights your app loads. Then edit text styles, each one a font, weight, size, line height and
letter spacing. A text style can only use a font's loaded weights.

**The preview** sets each text style as a specimen in your text colors, graded for contrast at
its own size and weight, and flags sizes and line heights that are hard to read.

Studio loads every typeface you name from Google Fonts, so the previews draw the real font
instead of its fallback.

> That's only for the preview. keyline never loads fonts, so your app still needs to load its
> own.

### Space

![Space: the number of grid steps on the left, every step on a ruler on the right](/studio/space.png)

**Edit** the space steps, either as a number of steps on the grid (`10` gives 4, 8, 12 … 40px
on a 4px grid) or as exact values.

**The preview** draws every step on a ruler over the grid, with the `makeSpace` call for each.
Steps are written in rem too, so they grow with the browser's text size.

### Sizes

![Sizes: button, input and icon-button heights, each shown as a tap target](/studio/sizes.png)

**Edit** the heights of inline elements, like `button` and `input`, in px. The editor shows the
rem value and whether the size is on the grid.

**The preview** draws each size as a tap target, checked against the 24px minimum (WCAG 2.5.8,
AA) and the 44px enhanced size (2.5.5, AAA), with advice for anything people tap on touch
screens.

### Radius

![Radius: each radius on buttons at every size, an input, a card and a focused button](/studio/radius.png)

**Edit** corner radii in px. `9999` makes a pill, shown as "pill".

**The preview** puts each radius on a button at each of your sizes, an input, a card and a
focused button, so you can see how it rounds small and large things and how the focus ring
follows it.

### Breakpoints

![Breakpoints: the layouts they make, which one each zoom level gets, and the makeResponsive call for each](/studio/breakpoints.png)

**Edit** the viewport widths, each meaning "this wide and wider".

**The preview** shows:

- **Layouts** - the ranges your breakpoints make, from "below mobile" up, with where 100% to 400%
  zoom lands on a 1280px screen.
- **Zoom** - which layout people get at each zoom level. At 400% zoom a 1280px screen is 320px
  wide, and that layout must work without scrolling sideways (WCAG 1.4.10).
- **In code** - the `makeResponsive` call and the media query for each layout.

### Containers

![Containers: named containers and widths, a resizable container running real container queries](/studio/containers.png)

**Edit** container names (the elements children respond to) and container widths (the widths
they respond at).

**The preview** shows:

- **Try it** - a container running real `@container` queries. Drag its corner, or jump to a
  width, and watch the sample card change layout.
- **Layouts** - the ranges your widths make, with where 400% zoom lands. A container is never
  wider than the screen, so the narrowest layouts must work without scrolling sideways.
- **In code** - the `makeContainerQuery` call and the container query for each layout.

### Layers

![Layers: the stacking order on the left, the stack drawn with each z-index on the right](/studio/layers.png)

**Edit** the stacking order. Add layers and move them **Up** and **Down**. Each is a z-index
100 above the one below.

**The preview** draws the stack, highest in front, with the browser's top layer (`<dialog>`,
popovers) above all of it. It lists the `makeLayer` call for each layer along with what to keep
in mind: a sticky layer can hide focus (WCAG 2.4.11), the top layer beats every z-index and
z-index only compares siblings.

### Motion

![Motion: durations and easings on the left, every duration with every easing, and each easing's curve](/studio/motion.png)

**Edit** durations in ms and easings as CSS timing functions (`cubic-bezier(…)`).

**The preview** shows:

- **Durations × easings** - press **Play** to run every duration with every easing, side by side.
- **Curves** - each easing drawn as a curve, and whether it eases out (for things arriving) or in
  (for things leaving).
- **In use** - a `makeTransition` call on a real menu.

Tick **Reduced motion** to see what people who ask for less motion get. Every duration drops
to almost nothing. The toolbar also shows your own system's setting.

### Focus

![Focus: the ring's color, width and offset, the ring on your surfaces and controls, and controls to tab through](/studio/focus.png)

**Edit** the focus ring's color (a semantic role or a palette color), width and offset.

**The preview** shows:

- **On your surfaces** - the ring on every surface role, around buttons at your sizes, an input, a
  link and an inset row, with its contrast. It needs 3:1 (WCAG 1.4.11).
- **Try it** - real controls. Press Tab to move through them and see the ring as keyboard users
  will.
- **Keep in mind** - never remove focus without a replacement, why the ring is an outline, how it
  can be covered, and when to use `makeFocusRing({ inset: true })`.

Tick **Light and dark side by side** to check both modes at once.

## What Studio doesn't edit

- **Your own utils' values** (`custom` in `tokens.json`). Studio leaves them exactly as they
  are, so edit them by hand. See [Writing a Util](/guides/custom-utils/writing-a-util).
- **Util code** (`.keyline/utils/`). Studio never writes TypeScript. It does run your utils
  when you save, so their checks still apply.

## Next

- [Editing & Saving](/guides/studio/editing-saving) - drafts, saving, themes and dark mode
- [Checks](/guides/studio/checks) - what Studio checks, and where problems show
