---
title: Guides/Utils/makeResponsive
---

# makeResponsive

A media query for a range of viewport widths, from your breakpoints.

```ts
makeResponsive({ from: "tablet" }); // @media (min-width: 768px)
makeResponsive({ from: "tablet", to: "desktop" });
// @media (min-width: 768px) and (max-width: calc(1280px - 1px))
```

|                       |                                  |
| --------------------- | -------------------------------- |
| **Signature**         | `makeResponsive({ from?, to? })` |
| **Returns**           | An `@media` rule's prelude       |
| **Values**            | `breakpoint` in `tokens.json`    |
| **Edit in Studio**    | Breakpoints                      |
| **Follows themes**    | No: the same in every theme      |
| **Follows dark mode** | No                               |

## Usage

```ts
import { makeResponsive } from "./.keyline/_generated/index.js";

const grid = css`
  display: grid;
  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: repeat(3, 1fr);
  }
`;
```

## Arguments

| Argument | Type                  | Description                                       |
| -------- | --------------------- | ------------------------------------------------- |
| `from`   | `Token<"breakpoint">` | This breakpoint's width and wider (inclusive)     |
| `to`     | `Token<"breakpoint">` | Narrower than this breakpoint's width (exclusive) |

`to` stops just before its width, so two ranges that meet will never overlap.

## Output

```css
@media (min-width: 768px) @media (max-width: calc(768px - 1px)) @media (min-width: 768px) and (max-width: calc(1280px - 1px));
```

CSS can't use variables in media queries, so the widths are written straight in.

## Values

```json
{
  "breakpoint": {
    "mobile": 480,
    "tablet": 768,
    "laptop": 1024,
    "desktop": 1280,
    "ultra-wide": 1536
  }
}
```

| Field        | Default        | Description           |
| ------------ | -------------- | --------------------- |
| `breakpoint` | the five above | Viewport widths in px |

## Themes and dark mode

Neither. Media queries are written with the top-level widths, so don't set `breakpoint` in a
theme since the queries won't change.

## Checks

None in the build. Studio shows which layout people get when they zoom in. At 400% zoom a 1280px
screen is 320px wide, and that layout has to work without scrolling sideways (WCAG 1.4.10).

## Related

- [makeContainerQuery](/guides/utils/makecontainerquery) - respond to a container's width instead
  of the viewport's
