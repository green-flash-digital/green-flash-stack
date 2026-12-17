---
title: Guides/Utils/makeLayer
---

# makeLayer

A z-index from a named stacking order, so nobody picks numbers.

```ts
makeLayer("modal"); // var(--acme-layer-modal), which is 300
```

|                       |                             |
| --------------------- | --------------------------- |
| **Signature**         | `makeLayer(layer)`          |
| **Returns**           | A `var()` reference         |
| **Values**            | `layer` in `tokens.json`    |
| **Edit in Studio**    | Layers                      |
| **Follows themes**    | No: the same in every theme |
| **Follows dark mode** | No                          |

## Usage

```ts
import { makeLayer } from "./.keyline/_generated/index.js";

const modal = css`
  position: fixed;
  z-index: ${makeLayer("modal")};
`;
```

## Arguments

| Argument | Type             | Description                   |
| -------- | ---------------- | ----------------------------- |
| `layer`  | `Token<"layer">` | A layer from `layer`: `modal` |

## Output

```css
var(--acme-layer-modal) /* 300 */
```

## Values

```json
{ "layer": ["dropdown", "sticky", "modal", "toast", "tooltip"] }
```

| Field   | Default | Description                                                          |
| ------- | ------- | -------------------------------------------------------------------- |
| `layer` | `[]`    | Layer names, **lowest first**. Each is a z-index 100 above the last. |

`dropdown` is 100, `sticky` 200, and so on. The gaps leave room for z-indexes inside a layer,
such as a badge on a sticky header. Only the order is yours, so two layers can never tie.

Elements in the browser's top layer sit above every z-index: a `<dialog>` opened with
`showModal()`, and popovers. They don't need a layer.

## Themes and dark mode

Neither: the order is the same in every theme.

## Checks

| Check            | Level | When                    |
| ---------------- | ----- | ----------------------- |
| `tokens-invalid` | error | A layer is listed twice |

## Related

- [makeFocusRing](/guides/utils/makefocusring): a sticky layer can cover focused elements
  (WCAG 2.4.11).
