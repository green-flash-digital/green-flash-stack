---
title: Guides/Introduction/Why keyline
---

# Why keyline

In engineering, a **keyline** is a bevel cut into a sharp edge so a part fits once it's
actually built. keyline does the same for design systems: it takes your token values (the
designer's intent) and turns them into typed CSS utils (the developer's implementation), so
the two never drift apart.

## The problem: tokens drift

Most design systems start with a list of values: colors, spacing, type sizes. Then the values
get copied into code, as CSS variables, a theme object or a Tailwind config, and from then on
there are two sources of truth.

- A designer renames `brand-blue` to `primary`. Every place that used the old name still
  compiles, and quietly falls back to nothing.
- Someone needs a spacing value that isn't on the scale, so they write `13px`. Nobody notices
  until the layout looks slightly off.
- Dark mode, a second brand or a contrast fix means touching every file that hard-coded a
  color.

## How keyline fixes it

You keep every value in one file, `.keyline/tokens.json`. keyline builds two things from it:

1. **CSS variables**, in `root.css`: every token, in every theme.
2. **Typed utils**, such as `makeColor` and `makeSpace`, that return references to those
   variables and only accept tokens that exist.

```ts
makeColor("primary"); // "var(--acme-color-primary)"
makeSpace(16); // "var(--acme-space-16-rem)"

makeColor("brand-blue"); // ✖ type error: not a color in this design system
makeSpace(13); // ✖ type error: not a step on the grid
```

Change a token once and it changes everywhere, because everything points at the same CSS
variable. Rename or remove one, and TypeScript points at every place that used it.

## Principles

- **The types do the work.** A util only accepts token names that exist, and the types come
  straight from your `tokens.json`. Nobody writes a generic to describe their own tokens.
- **Values are data; utils are code.** Every value lives in `tokens.json`, which you edit by
  hand or in [Keyline Studio](/guides/studio/keyline-studio). Each util, built-in or your
  own, is one function that says how its values become CSS.
- **Light at runtime.** A util is a plain function that returns a string. There's no theme
  object, provider or setup, and nothing is computed when your app loads: an app that uses
  only `makeSpace` bundles about 0.5 KB, its values included.
- **Generated output is yours to read.** The build writes plain TypeScript and CSS into your
  project's `.keyline/_generated/`. Nothing is hidden in `node_modules`.
- **Themes change values, never tokens.** Every theme must give a value to every token, so a
  util call that type-checks works in every theme.
- **Accessibility is checked, not assumed.** The build flags text that fails contrast in
  either mode and a focus ring that's too faint, and fails when a value falls off your grid.
  Set `base.contrastCheck` to `"error"` and low contrast fails the build too.

## Two kinds of util

- **Atomic** utils return a CSS variable: `makeColor("primary-100")`, `makeSpace(8)`,
  `makeRadius("md")`.
- **Composed** utils write the parts of CSS that are tedious but well understood: media and
  container queries, focus rings, text styles.

```ts
makeResponsive({ from: "tablet" }); // "@media (min-width: 768px)"
makeFocusRing(); // "outline: var(--acme-focus-ring-width) solid …; outline-offset: …;"
```

You can write your own of either kind, typed exactly like the built-ins.

## Where it fits

keyline isn't a component library or a CSS framework. It sits underneath whatever you style
with. Every util returns a string, so it works with any library that runs your styles at
build time or in the browser: Linaria, Pigment, Vanilla Extract, Emotion, styled-components
and more. See [Styling Libraries](/guides/styling-libraries/compatibility).

Ready? [Get started](/guides/introduction/getting-started).
