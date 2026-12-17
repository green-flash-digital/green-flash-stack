---
title: Guides/Utils/makeReset
---

# makeReset

Strips an element's browser defaults, so you can style it from scratch.

```ts
makeReset("button"); // margin: 0; padding: 0; border: none; background: none;
```

|                       |                                                   |
| --------------------- | ------------------------------------------------- |
| **Signature**         | `makeReset(element)`                              |
| **Returns**           | Declarations (and nested rules for some elements) |
| **Values**            | None                                              |
| **Edit in Studio**    | None                                              |
| **Follows themes**    | No                                                |
| **Follows dark mode** | No                                                |

## Usage

```ts
import { makeReset } from "./.keyline/_generated/index.js";

const plainButton = css`
  ${makeReset("button")}
  cursor: pointer;
`;
```

## Arguments

| Argument  | Type                                                  | Description          |
| --------- | ----------------------------------------------------- | -------------------- |
| `element` | `"ul"`, `"button"`, `"body"`, `"anchor"` or `"input"` | The element to reset |

## Output

| `element` | What it resets                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `body`    | `margin` and `padding`                                                                                                                     |
| `button`  | `margin`, `padding`, `border` and `background`                                                                                             |
| `ul`      | `margin` and `padding`, and each `li`'s margin, padding and bullet                                                                         |
| `anchor`  | The underline, and the link color (visited included), which it inherits instead                                                            |
| `input`   | Margin, padding, border, background, `appearance` and the outline; inherits font and color; and the number spinners and range slider thumb |

`ul`, `anchor` and `input` include nested rules (`li { … }`, `&:visited`), so use them in a
library that supports nesting.

## Values

None.

## Themes and dark mode

Neither: it's fixed CSS.

## Checks

None.

## Related

- [makeVisuallyHidden](/guides/utils/makevisuallyhidden): the other fixed-CSS helper.
