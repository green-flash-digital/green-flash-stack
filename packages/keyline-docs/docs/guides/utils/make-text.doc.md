---
title: Guides/Utils/makeText
---

# makeText

A whole text style: font, weight, size, line height and letter spacing.

```ts
makeText("heading");
// font: var(--acme-text-heading);
// letter-spacing: var(--acme-text-heading-letter-spacing);
```

|                       |                         |
| --------------------- | ----------------------- |
| **Signature**         | `makeText(style)`       |
| **Returns**           | Two declarations        |
| **Values**            | `text` in `tokens.json` |
| **Edit in Studio**    | Type                    |
| **Follows themes**    | Yes                     |
| **Follows dark mode** | No                      |

## Usage

```ts
import { makeSemanticColor, makeText } from "./.keyline/_generated/index.js";

const heading = css`
  ${makeText("heading")}
  color: ${makeSemanticColor("text")};
`;
```

Libraries that take style objects (like Vanilla Extract) need one value per property, so build
the font from [makeFontFamily](/guides/utils/makefontfamily),
[makeFontWeight](/guides/utils/makefontweight) and [makeRem](/guides/utils/makerem) instead. See
[Styling Libraries](/guides/styling-libraries/compatibility).

## Arguments

| Argument | Type            | Description                     |
| -------- | --------------- | ------------------------------- |
| `style`  | a key of `text` | A text style: `body`, `heading` |

## Output

```css
font: var(--acme-text-heading);
letter-spacing: var(--acme-text-heading-letter-spacing);
```

The `font` shorthand plus `letter-spacing`, since the shorthand can't hold it:

```css
--acme-text-heading: var(--acme-font-weight-bold) 2rem/1.2 var(--acme-font-family-sans);
--acme-text-heading-letter-spacing: -0.02em;
```

## Values

```json
{
  "text": {
    "body": { "font": "sans", "weight": "regular", "size": 16, "lineHeight": 1.5 },
    "heading": {
      "font": "sans",
      "weight": "bold",
      "size": 32,
      "lineHeight": 1.2,
      "letterSpacing": "-0.02em"
    }
  }
}
```

| Field           | Default  | Description                                                  |
| --------------- | -------- | ------------------------------------------------------------ |
| `font`          | required | A key of `font`                                              |
| `weight`        | required | One of that font's `weights`                                 |
| `size`          | required | In px; written as rem, so it follows the browser's text size |
| `lineHeight`    | required | A multiple of the size: `1.5`                                |
| `letterSpacing` | `0`      | In em, so it scales with the size: `"-0.02em"` or `-0.02`    |

## Themes and dark mode

A theme can change any text style's values, but it can't add or remove styles. Text styles don't
change in dark mode.

## Checks

| Check            | Level | When                                                                          |
| ---------------- | ----- | ----------------------------------------------------------------------------- |
| `tokens-invalid` | error | A style uses a font that doesn't exist, or a weight that font isn't loaded in |

Your editor checks this as you type too, through `$schema`. Studio grades each style for
contrast at its own size and weight.

## Related

- [makeFontFamily](/guides/utils/makefontfamily) and [makeFontWeight](/guides/utils/makefontweight):
  the pieces.
