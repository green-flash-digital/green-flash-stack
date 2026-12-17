---
title: Guides/Introduction/Project Structure
---

# Project Structure

Everything keyline needs lives in one folder, `.keyline/`, next to your `package.json`:

```
.keyline/
├── tokens.json          every value: colors, space, fonts, breakpoints, …
├── utils/               your own utils, one file each (keyline add util <name>)
├── .gitignore           written by the build: ignores _generated/
└── _generated/          written by keyline build; never edit it
    ├── index.ts            every util: import from here
    ├── make<Name>.ts       one per util
    ├── tokens.ts           every util's token names, as types
    ├── root.css            every token as a CSS variable, in every theme
    ├── themes/<name>.css   one theme on its own, when you have themes
    └── tokens.schema.json  validation and autocomplete for tokens.json
```

## What to commit

**Commit `tokens.json`, `utils/` and `.gitignore`.** They're the source: everything else is
built from them.

**Don't commit `_generated/`.** The build writes a `.gitignore` that ignores it, and rewrites
it on every build. Run `keyline build` before your app's own build (in CI, in a `prebuild`
script or as a Turborepo dependency) so it's there:

```json
{
  "scripts": {
    "prebuild": "keyline build",
    "build": "vite build"
  }
}
```

## `tokens.json`

Every value in your design system. Each top-level section feeds a built-in util (`color`
feeds `makeColor`, `space` feeds `makeSpace`), and `custom` holds your own utils' values.

The `$schema` line points at `_generated/tokens.schema.json`, which the build writes for the
keyline version you have installed. Your editor uses it to validate and autocomplete the file,
including names that depend on your own values, such as the fonts a text style can use.

## `utils/`

Your own utils, one file each, named after the util: `utils/border.ts` defines `makeBorder`.
It doesn't exist until you add one with `keyline add util <name>`.

## `_generated/`

Plain, readable TypeScript and CSS. Open any file to see exactly what a util does: each
`make<Name>.ts` is a few lines that call the util with your values written in.

```ts
// _generated/makeColor.ts
import { createMakeColor, type MakeColor } from "@keylinejs/core";

import type { Tokens } from "./tokens.js";

export const makeColor: MakeColor<Tokens> = createMakeColor(
  {},
  {
    prefix: "acme",
    cssVar: (token) => `var(--acme-color-${token})`
  }
);
```

`root.css` holds the values themselves:

```css
:root,
[data-theme="default"] {
  --acme-base-font-size: 16px;
  --acme-color-primary-50: oklch(0.9451 0.0837 195.8);
  /* … */
  --acme-color-primary: oklch(0.6565 0.1298 170.09);
  /* … */
}
```

The build replaces `_generated/` in one go, and only when everything succeeds. A build that
fails leaves the previous one in place, so your app keeps working while you fix it.

## Finding `.keyline/`

Every `keyline` command looks for `.keyline/tokens.json` in the current folder, then each
parent folder in turn, so you can run them from anywhere inside your project.

In a monorepo, each package that has its own design system gets its own `.keyline/`. To share
one design system between apps, publish it as a tokens package: see [Publishing a Tokens
Package](/guides/sharing/publishing-a-tokens-package).
