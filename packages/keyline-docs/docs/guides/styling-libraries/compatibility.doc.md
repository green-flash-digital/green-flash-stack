---
title: Guides/Styling Libraries/Compatibility
---

# Styling Libraries

keyline isn't tied to any one styling library. Every util is a plain function that returns a
string: a CSS variable (`var(--ds-space-16-rem)`), a value
(`color-mix(in oklch, var(--ds-color-primary), transparent 80%)`), a few declarations
(`makeText`, `makeFocusRing`) or a media query (`makeResponsive`). Any styling library that
runs your code, at build time or in the browser, can use them.

Libraries that extract styles _statically_ (by reading your source without running it) can't
call a function, so they can't use the utils as they are today.

## Compatibility

Every library below was tested by building the same component with that library's own tooling
and checking the CSS it produced.

| Library               | Works | Notes                                                                                                                                                                                          |
| --------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Linaria**           | ✅    | Every util. Evaluated at build time, so the CSS has your variables in it and nothing runs in the browser.                                                                                      |
| **Pigment CSS**       | ✅    | Every util. Evaluated at build time, like Linaria.                                                                                                                                             |
| **Emotion**           | ✅    | Every util. Styles are made in the browser (or during server rendering).                                                                                                                       |
| **styled-components** | ✅    | Every util. Styles are made in the browser (or during server rendering).                                                                                                                       |
| **Vanilla Extract**   | ✅    | Value utils. `.css.ts` files run at build time. Style objects take one value per property, so `makeText` and `makeFocusRing` don't fit; see below.                                             |
| **Plain CSS**         | ✅    | The variables in `root.css`, used directly (`var(--ds-color-primary)`). No functions, so no type checking, but every value, theme and dark mode works. CSS Modules and Sass work the same way. |
| **Compiled**          | ⚠️    | Value utils only, and they're called in the browser on every render rather than at build time. `makeText` and other utils that return declarations break its CSS parser.                       |
| **StyleX**            | ❌    | `stylex.create` only accepts values written in place, or imported from its own `.stylex.ts` files.                                                                                             |
| **Panda CSS**         | ❌    | `css()` only accepts values it can read statically; a util call gets _"received a dynamic argument, so no static CSS was generated"_.                                                          |

## Plain CSS

Plain CSS, CSS Modules and Sass can't call functions, but they don't need to. Every token is
already a CSS variable in `root.css`, so import it once and use the variables directly. You
still get every value, theme and dark mode... you just lose the type checking.

```css
@import "./.keyline/_generated/root.css";

.card {
  font: var(--ds-text-heading);
  letter-spacing: var(--ds-text-heading-letter-spacing);
  color: var(--ds-semantic-text);
  padding: var(--ds-space-16-rem);
  border-radius: var(--ds-radius-md);
}
```

> Not sure what a variable is called? Open `.keyline/_generated/root.css` and every token is
> listed there by name.

## Template literals vs. style objects

Libraries that take CSS as a template literal (Linaria, Pigment, Emotion, styled-components)
accept any util, including ones that return several declarations:

```ts
const heading = css`
  ${makeText("heading")} /* font: …; letter-spacing: … */
  &:focus-visible {
    ${makeFocusRing()}
  }
  ${makeResponsive({ from: "tablet" })} {
    padding: ${makeSpace(24)};
  }
`;
```

Libraries that take style objects (Vanilla Extract and the object form of Emotion's `css`)
take one value per property. Use the value utils and build the font from its parts:

```ts
export const heading = style({
  fontFamily: makeFontFamily("sans"),
  fontWeight: makeFontWeight("bold"),
  fontSize: makeRem(32),
  padding: makeSpace(24)
});
```

## Build-time vs. browser

Every library in the table ends up with the same CSS (references to the variables in
`root.css`), so themes and dark mode work the same in all of them. The only difference is
_when_ the util runs:

- **At build time** (Linaria, Pigment, Vanilla Extract) - the util runs once during your
  build and nothing from keyline ships to the browser.
- **In the browser** (Emotion, styled-components) - the util runs when the styles are made.
  The utils are tiny (an app that only uses `makeSpace` bundles about 0.5 KB, values included)
  and don't do any work beyond joining strings. See [Bundle Size](/reference/bundle-size).

Either way, import `root.css` once in your app's entry so the variables exist.
