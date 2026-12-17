---
title: Guides/Sharing/Multiple Design Systems
---

# Multiple Design Systems

Each `.keyline/` is its own design system, typed by its own tokens only. Two can live in one app,
such as your product's and a partner's, or a new one you're moving to, without their names
mixing.

```ts
import "@acme/tokens/root.css";
import "@beta/tokens/root.css";

import { makeColor } from "@acme/tokens";
import { makeColor as makeBetaColor } from "@beta/tokens";

makeColor("primary"); // var(--acme-color-primary)
makeBetaColor("primary"); // var(--beta-color-primary)
```

Each `makeColor` only accepts its own design system's colors.

## Give each one its own prefix

Every CSS variable starts with the design system's `prefix`, so two design systems can share
`:root` without overwriting each other. Two with the same prefix write the same variable names,
and whichever stylesheet loads last wins. Pick the prefix when you run `keyline init`, or change
`prefix` in `tokens.json`.

## Where the CLI looks

`keyline build`, `dev` and `studio` use the nearest `.keyline/`: the one in the folder you run
them from, or else the closest one in a parent folder. In a monorepo with a design system per
package, run them from each package:

```
packages/
├── acme-tokens/
│   ├── .keyline/
│   └── package.json     "build": "keyline build --dist dist"
└── beta-tokens/
    ├── .keyline/
    └── package.json     "build": "keyline build --dist dist"
```

Each package's `build` script runs in its own folder, so a workspace-wide build (for example
`turbo run build`) builds every design system.

Studio edits one design system at a time. To edit both, run a second Studio on another port:

```sh
cd packages/beta-tokens && npx keyline studio --port 5701
```

## Design systems vs. themes

Reach for a second design system when the two have different tokens: other colors, other space
steps, other fonts by job. If they have the same tokens with different values, such as a
brand's light, dark and high-contrast looks, that's one design system with
[themes](/guides/theming/themes), and every util works in all of them.
