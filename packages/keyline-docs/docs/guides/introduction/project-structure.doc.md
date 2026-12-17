---
title: Guides/Introduction/Project Structure
---

# Project Structure

Everything keyline needs lives in a single folder, `.keyline/`, right next to your
`package.json`. Nothing is scattered across your project and nothing is hidden away in
`node_modules`:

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

- **Commit** - `tokens.json`, `utils/` and `.gitignore`. These are the source and everything
  else is built from them.
- **Don't commit** - `_generated/`. The build writes a `.gitignore` that ignores it and
  rewrites it on every build.

Since `_generated/` isn't committed, run `keyline build` before your app's own build (in CI, a
`prebuild` script, a Turborepo dependency, etc...) so it's always there:

```json
{
  "scripts": {
    "prebuild": "keyline build",
    "build": "vite build"
  }
}
```

## `tokens.json`

Every value in your design system lives here. Each top-level section feeds a built-in util
(`color` feeds `makeColor`, `space` feeds `makeSpace`, etc...) and `custom` holds the values
for your own utils.

The `$schema` line points at `_generated/tokens.schema.json`, which the build writes for the
keyline version you have installed. Your editor uses it to validate and autocomplete the file,
including names that depend on your own values, such as the fonts a text style can use.

## `utils/`

Your own utils, one file each, named after the util: `utils/border.ts` defines `makeBorder`.
It doesn't exist until you add one with `keyline add util <name>`.

## `_generated/`

Plain, readable TypeScript and CSS. There's no magic here... open any file to see exactly
what a util does. Each `make<Name>.ts` is just a few lines that call the util with your values
written in.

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

The build replaces `_generated/` all in one go, and only when everything succeeds. If a build
fails, the previous one stays in place so your app keeps working while you fix it.

## Finding `.keyline/`

Every `keyline` command looks for `.keyline/tokens.json` in the current folder and then in
each parent folder, so you can run them from anywhere inside your project.

In a monorepo, each package that has its own design system gets its own `.keyline/`. If you
need to share one design system across several apps, publish it as a tokens package. See
[Publishing a Tokens Package](/guides/sharing/publishing-a-tokens-package).
