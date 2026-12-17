---
title: Guides/Utils/makeFontFamily
---

# makeFontFamily

A font, named by the job it does (`sans`, `mono`), with its fallback stack.

```ts
makeFontFamily("sans"); // var(--acme-font-family-sans)
```

|                       |                         |
| --------------------- | ----------------------- |
| **Signature**         | `makeFontFamily(font)`  |
| **Returns**           | A `var()` reference     |
| **Values**            | `font` in `tokens.json` |
| **Edit in Studio**    | Type                    |
| **Follows themes**    | Yes                     |
| **Follows dark mode** | No                      |

## Usage

```ts
import { makeFontFamily } from "./.keyline/_generated/index.js";

const code = css`
  font-family: ${makeFontFamily("mono")};
`;
```

For a whole text style at once, use [makeText](/guides/utils/maketext).

## Arguments

| Argument | Type            | Description                       |
| -------- | --------------- | --------------------------------- |
| `font`   | a key of `font` | A font by its job: `sans`, `mono` |

## Output

```css
var(--acme-font-family-sans) /* "Source Sans 3", system-ui, … */
```

## Values

```json
{
  "font": {
    "sans": { "name": "Source Sans 3", "fallback": "sans-serif", "weights": ["regular", "bold"] },
    "mono": { "name": "JetBrains Mono", "fallback": "monospace", "weights": ["regular"] }
  }
}
```

| Field      | Default        | Description                                                                                            |
| ---------- | -------------- | ------------------------------------------------------------------------------------------------------ |
| `name`     | required       | The typeface, as CSS knows it                                                                          |
| `fallback` | `"sans-serif"` | `"sans-serif"`, `"serif"` or `"monospace"` (each becomes a full system stack), or your own CSS list    |
| `weights`  | required       | The weights your app loads this typeface in: see [makeFontWeight](/guides/utils/makefontweight#values) |

Naming fonts by the job they do means a theme can swap the typeface behind `sans` without a
single component changing.

> keyline doesn't load fonts. Load them in your app (`@font-face`, Google Fonts, your
> framework's font tooling) in the weights you list.

## Themes and dark mode

A theme can swap a font's typeface, fallback or weights, but it can't add or remove fonts. Fonts
don't change in dark mode.

## Checks

| Check            | Level | When                                  |
| ---------------- | ----- | ------------------------------------- |
| `tokens-invalid` | error | A font has no `name`, or no `weights` |

## Related

- [makeFontWeight](/guides/utils/makefontweight) - the weight
- [makeText](/guides/utils/maketext) - font, weight, size and line height together
