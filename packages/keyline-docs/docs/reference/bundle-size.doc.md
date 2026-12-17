---
title: Reference/Bundle Size
---

# Bundle Size

keyline does its work at build time, so what reaches your users is small: a few plain functions
and a stylesheet of CSS variables. Here's what it adds to an app, measured on this site's own
design system.

|                        |   Size | Gzipped | Third-party code |
| ---------------------- | -----: | ------: | ---------------: |
| `makeSpace` only       |  474 B |   256 B |              0 B |
| 7 common utils         | 4.4 KB |  1.6 KB |              0 B |
| Every util and token   | 9.1 KB |  3.1 KB |              0 B |
| `root.css` (91 tokens) | 4.7 KB |  1.1 KB |              0 B |

The seven common utils are `makeColor`, `makeSemanticColor`, `makeSpace`, `makeRadius`,
`makeText`, `makeResponsive` and `makeFocusRing`.

## Why it's small

- **Utils are plain functions.** Each returns a string, such as `var(--acme-space-16-rem)`.
  There's no theme object to pass around, no provider to wrap your app in, and no style engine
  of keyline's own running in the browser.
- **You only ship the utils you import.** Each util is its own module, carrying only its own
  values, so a bundler drops every util your app doesn't use.
- **The heavy lifting stays in the build.** Reading `tokens.json`, generating colors,
  checking contrast and validating the file all happen in `keyline build`. The runtime package,
  `@keylinejs/core`, pulls none of that code into your bundle: no zod, no color library, no
  Node built-ins.
- **The CSS is just variables.** `root.css` defines each token once on `:root`. A theme lists
  only the values it changes, so each theme adds only what's different.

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
