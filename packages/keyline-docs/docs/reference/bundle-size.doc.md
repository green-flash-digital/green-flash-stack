---
title: Reference/Bundle Size
---

# Bundle Size

keyline does all of its heavy lifting at build time, so what actually reaches your users is
small: a handful of plain functions and a stylesheet of CSS variables. Below is what it adds to
an application, measured against this site's own design system.

|                        |   Size | Gzipped | Third-party code |
| ---------------------- | -----: | ------: | ---------------: |
| `makeSpace` only       |  474 B |   256 B |              0 B |
| 7 common utils         | 4.4 KB |  1.6 KB |              0 B |
| Every util and token   | 9.1 KB |  3.1 KB |              0 B |
| `root.css` (91 tokens) | 4.7 KB |  1.1 KB |              0 B |

The seven common utils are `makeColor`, `makeSemanticColor`, `makeSpace`, `makeRadius`,
`makeText`, `makeResponsive` and `makeFocusRing`.

## Why it's small

- **Plain functions** - every util returns a string, like `var(--acme-space-16-rem)`. There's
  no theme object to pass around, no provider to wrap your app in and no style engine running
  in the browser.
- **Only what you import** - each util is its own module with only its own values, so your
  bundler drops every util your application doesn't use.
- **The heavy lifting stays in the build** - reading `tokens.json`, generating colors, checking
  contrast and validating the file all happen in `keyline build`. None of that code ends up in
  your bundle... no zod, no color library, no Node built-ins.
- **Just CSS variables** - `root.css` defines each token once on `:root`, and a theme only lists
  the values it changes.

## How it's measured

Each row is a tiny app that imports some utils from this site's design system,
[@documints/tokens](https://github.com/green-flash-digital/green-flash-stack/tree/main/packages/documints-tokens),
and calls them. esbuild bundles it for the browser, minified and tree-shaken, as a production
build would. **Size** is the bundled output, **Gzipped** is that output after `gzip -9`, and
**Third-party code** is the part of the output that came from any package other than
`@keylinejs/core`. `root.css` is measured as `keyline build` writes it, without minifying.

Your numbers depend on your tokens: a bigger palette means more values in `makeColor` and more
variables in `root.css`. To measure this site's numbers yourself, run the script in the
keyline repository:

```sh
yarn workspace @keylinejs/docs size
```
