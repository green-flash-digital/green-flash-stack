---
title: Guides/Utils/makeContainer
---

# makeContainer

Makes an element a named container that children can respond to.

```ts
makeContainer("card"); // container: card / inline-size;
```

|                       |                                    |
| --------------------- | ---------------------------------- |
| **Signature**         | `makeContainer(name)`              |
| **Returns**           | A `container` declaration          |
| **Values**            | `container.names` in `tokens.json` |
| **Edit in Studio**    | Containers                         |
| **Follows themes**    | No: the same in every theme        |
| **Follows dark mode** | No                                 |

## Usage

```ts
import { makeContainer, makeContainerQuery } from "./.keyline/_generated/index.js";

const card = css`
  ${makeContainer("card")}
`;

const cardBody = css`
  ${makeContainerQuery({ name: "card", from: "md" })} {
    grid-template-columns: 1fr 2fr;
  }
`;
```

## Arguments

| Argument | Type                     | Description                   |
| -------- | ------------------------ | ----------------------------- |
| `name`   | one of `container.names` | The container this element is |

A name that isn't in `container.names` is a type error, and it throws if one somehow gets
through.

## Output

```css
container: card / inline-size;
```

A whole declaration, so use it wherever declarations go.

## Values

```json
{ "container": { "names": ["card", "sidebar"] } }
```

| Field             | Default | Description                                 |
| ----------------- | ------- | ------------------------------------------- |
| `container.names` | `[]`    | The elements children respond to, each once |

## Themes and dark mode

Neither. Containers are the same in every theme.

## Checks

| Check            | Level | When                   |
| ---------------- | ----- | ---------------------- |
| `tokens-invalid` | error | A name is listed twice |

## Related

- [makeContainerQuery](/guides/utils/makecontainerquery) - the query children use
