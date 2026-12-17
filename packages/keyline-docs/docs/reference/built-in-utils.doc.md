---
title: Reference/Built-in Utils
---

# Built-in Utils

Every util `keyline build` writes, with real output for the `acme` prefix. Each util's argument
is typed by your own `tokens.json`, so any name that isn't in it is a type error.

Import them from `.keyline/_generated/index.js` or from your tokens package. Each util's name
links to its own page.

## Color

| Util                                                   | Takes                                              |
| ------------------------------------------------------ | -------------------------------------------------- |
| [`makeColor`](/guides/utils/makecolor)                 | a palette color; `{ opacity }`                     |
| [`makeSemanticColor`](/guides/utils/makesemanticcolor) | a semantic role; `{ opacity }`                     |
| [`makeLightDark`](/guides/utils/makelightdark)         | two colors, each a color or `[color, { opacity }]` |

```ts
makeColor("primary-300", { opacity: 0.5 });
// color-mix(in oklch, var(--acme-color-primary-300), transparent 50%)

makeSemanticColor("text");
// var(--acme-semantic-text)

makeLightDark("neutral-50", "neutral-900");
// light-dark(var(--acme-color-neutral-50), var(--acme-color-neutral-900))
```

## Space and size

| Util                                   | Takes                                                 |
| -------------------------------------- | ----------------------------------------------------- |
| [`makeSpace`](/guides/utils/makespace) | a space step; `{ unit }`, `"rem"` (default) or `"px"` |
| [`makeSize`](/guides/utils/makesize)   | a size; `{ unit }`, `"rem"` (default) or `"px"`       |
| [`makeRem`](/guides/utils/makerem)     | px, converted with `base.fontSize`                    |
| [`makePx`](/guides/utils/makepx)       | a number                                              |

```ts
makeSpace(8);
// var(--acme-space-8-rem)

makeSpace(8, { unit: "px" });
// var(--acme-space-8-px)

makeSize("button");
// var(--acme-size-button-rem)

makeRem(24);
// 1.5rem

makePx(2);
// 2px
```

## Layout

| Util                                                     | Takes                                              |
| -------------------------------------------------------- | -------------------------------------------------- |
| [`makeResponsive`](/guides/utils/makeresponsive)         | `{ from?, to? }`: breakpoints                      |
| [`makeContainer`](/guides/utils/makecontainer)           | a container name                                   |
| [`makeContainerQuery`](/guides/utils/makecontainerquery) | `{ name, from?, to? }`: a container and its widths |
| [`makeRadius`](/guides/utils/makeradius)                 | a radius                                           |
| [`makeLayer`](/guides/utils/makelayer)                   | a layer                                            |

```ts
makeResponsive({ from: "tablet", to: "desktop" });
// @media (min-width: 768px) and (max-width: calc(1280px - 1px))

makeContainer("card");
// container: card / inline-size;

makeContainerQuery({ name: "card", from: "md" });
// @container card (min-width: 480px)

makeRadius("md");
// var(--acme-radius-md)

makeLayer("modal");
// var(--acme-layer-modal)
```

## Motion

| Util                                             | Takes                                             |
| ------------------------------------------------ | ------------------------------------------------- |
| [`makeDuration`](/guides/utils/makeduration)     | a duration                                        |
| [`makeEasing`](/guides/utils/makeeasing)         | an easing                                         |
| [`makeTransition`](/guides/utils/maketransition) | properties (one or a list), a duration, an easing |

```ts
makeDuration("base");
// var(--acme-duration-base)

makeEasing("standard");
// var(--acme-easing-standard)

makeTransition(["opacity", "transform"], "base", "standard");
```

## Type

| Util                                             | Takes              |
| ------------------------------------------------ | ------------------ |
| [`makeFontFamily`](/guides/utils/makefontfamily) | a font, by its job |
| [`makeFontWeight`](/guides/utils/makefontweight) | a weight           |
| [`makeText`](/guides/utils/maketext)             | a text style       |

```ts
makeFontFamily("sans");
// var(--acme-font-family-sans)

makeFontWeight("bold");
// var(--acme-font-weight-bold)

makeText("heading");
// font: var(--acme-text-heading);
// letter-spacing: var(--acme-text-heading-letter-spacing);
```

## Helpers

| Util                                                     | Takes                                                 |
| -------------------------------------------------------- | ----------------------------------------------------- |
| [`makeFocusRing`](/guides/utils/makefocusring)           | `{ inset? }`                                          |
| [`makeReset`](/guides/utils/makereset)                   | `"ul"`, `"button"`, `"body"`, `"anchor"` or `"input"` |
| [`makeVisuallyHidden`](/guides/utils/makevisuallyhidden) | `{ focusable? }`                                      |

```ts
makeFocusRing();
// outline: var(--acme-focus-ring-width) solid var(--acme-focus-ring-color);
// outline-offset: var(--acme-focus-ring-offset);

makeReset("button"); // strips the element's browser defaults

makeVisuallyHidden({ focusable: true }); // hidden on screen, still read by screen readers
```

## Also exported

- **`themes`** - every theme name, `"default"` first, as a `const` array.
- **`Theme`** - their union type, for `data-theme`.
- **`Token<"name">`** (from `_generated/tokens.js`): any util's token names, such as
  `Token<"color">`.

Your own utils are exported next to these, from the same `index.js`.
