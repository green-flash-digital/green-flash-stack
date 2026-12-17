---
title: Guides/Introduction/Getting Started
---

# Getting Started

Getting keyline into a project takes about a minute. Below is everything from creating the
project to using your first typed util.

## Create a project

From your app's root folder (the one with `package.json`):

```sh
npx keylinejs init
```

`init` asks for a **prefix**: a short name that starts every CSS variable keyline writes
(`--acme-color-primary`), so they can't clash with anyone else's. It defaults to the folder's
name. Pass `--prefix acme` to skip the question.

Then it:

1. **Creates `.keyline/tokens.json`** - with every section and its defaults: 10 space steps on
   a 4px grid, five breakpoints and an empty palette for you to fill in.
2. **Adds `@keylinejs/core`** - to your dependencies, using the package manager you ran it with
   (or the one whose lockfile it finds). Your app imports it at runtime, so it needs to go in
   `dependencies` (not `devDependencies`). Pass `--skip-install` if you'd rather install it
   yourself.
3. **Runs the first build** - which writes `.keyline/_generated/`.

Install the CLI in your project as well, so everyone on the team is running the same version:

```sh
npm install -D keylinejs
```

## Add your first tokens

> **Start with Keyline Studio.** It edits the same `tokens.json` file, but you can actually see
> every color, type size and space step as you pick it, and each one is graded for contrast and
> accessibility before it ever reaches your app. It's the fastest way to get to a design system
> that passes its checks.

```sh
npx keyline studio
```

Studio opens in your browser. Pick a vibe, add your colors and hit save. Studio writes
straight to `.keyline/tokens.json` and `keyline dev` picks up the change. See
[Keyline Studio](/guides/studio/keyline-studio) for a tour of every section.

![Keyline Studio's palette editor: the vibe and palette on the left, every color graded for contrast on the right](/studio/color-palette.png)

### Or edit tokens.json by hand

Open `.keyline/tokens.json`. Your editor validates and autocompletes it as you type, through
the `$schema` line at the top. Add a vibe and a couple of colors:

```json
{
  "$schema": "./_generated/tokens.schema.json",
  "prefix": "acme",
  "color": {
    "vibe": { "type": "jewel", "lightness": 0.65, "chroma": 0.14 },
    "palette": {
      "primary": { "hue": 172, "variants": 10 },
      "neutral": { "hex": "#64748b", "variants": 10 }
    }
  },
  "radius": { "sm": 4, "md": 8 }
}
```

`primary` gets its lightness and chroma from the vibe, so every `hue` color you add matches
it. `variants: 10` adds `primary-50` to `primary-900`.

You can switch between the two at any time. Open Studio later and it'll show everything you
wrote by hand, graded.

## Build while you work

```sh
npx keyline dev
```

`dev` builds once and then rebuilds whenever `tokens.json` or anything in `.keyline/utils/`
changes. For a one-off build, like in CI, use `keyline build`. If anything is wrong, both exit
non-zero and write nothing at all, so a broken token never makes it into your app.

## Use the CSS variables

Import `root.css` once, wherever your app starts (your entry file, root layout, global
stylesheet, etc...):

```ts
import "./.keyline/_generated/root.css";
```

It defines every token as a CSS variable on `:root`.

## Use the utils

Import utils from `.keyline/_generated/index.js` and use them wherever you write styles:

```ts
import { css } from "@linaria/core";
import { makeColor, makeRadius, makeSpace } from "./.keyline/_generated/index.js";

export const button = css`
  padding: ${makeSpace(8)} ${makeSpace(16)};
  background: ${makeColor("primary")};
  color: white;
  border-radius: ${makeRadius("md")};

  &:hover {
    background: ${makeColor("primary-700")};
  }
`;
```

Let's say you try a token that doesn't exist, like `makeColor("tertiary")`. TypeScript stops
you right there. Add `tertiary` to `tokens.json` and the error goes away as soon as
`keyline dev` rebuilds.

> The generated files are TypeScript but they're imported with `.js` extensions. That's the
> standard setup for TypeScript with ES modules: any bundler, along with TypeScript's
> `"moduleResolution": "bundler"` or `"nodenext"`, maps them to the `.ts` files.

## Next

- [Keyline Studio](/guides/studio/keyline-studio) - edit your tokens visually, with every
  check shown as you go
- [Project Structure](/guides/introduction/project-structure) - what's in `.keyline/` and
  what to commit
- [Styling Libraries](/guides/styling-libraries/compatibility) - using keyline with your
  CSS-in-JS library
