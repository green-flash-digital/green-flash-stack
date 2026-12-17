---
title: Guides/Utils/makeContainerQuery
---

# makeContainerQuery

A container query for a range of a named container's widths.

```ts
makeContainerQuery({ name: "card", from: "md" }); // @container card (min-width: 480px)
```

|                       |                                            |
| --------------------- | ------------------------------------------ |
| **Signature**         | `makeContainerQuery({ name, from?, to? })` |
| **Returns**           | An `@container` rule's prelude             |
| **Values**            | `container` in `tokens.json`               |
| **Edit in Studio**    | Containers                                 |
| **Follows themes**    | No: the same in every theme                |
| **Follows dark mode** | No                                         |

## Usage

```ts
import { makeContainerQuery } from "./.keyline/_generated/index.js";

const cardBody = css`
  display: grid;
  ${makeContainerQuery({ name: "card", from: "md" })} {
    grid-template-columns: 1fr 2fr;
  }
`;
```

The container itself is set with [makeContainer](/guides/utils/makecontainer).

## Arguments

| Argument | Type                        | Description                                   |
| -------- | --------------------------- | --------------------------------------------- |
| `name`   | one of `container.names`    | The container to respond to. Always required. |
| `from`   | a key of `container.widths` | This width and wider (inclusive)              |
| `to`     | a key of `container.widths` | Narrower than this width (exclusive)          |

Queries always name their container, so a query never accidentally lands on whichever container
happens to be nearest.

## Output

```css
@container card (min-width: 480px)
@container card (max-width: 479px)
@container card (min-width: 320px) and (max-width: 639px);
```

## Values

```json
{ "container": { "names": ["card", "sidebar"], "widths": { "sm": 320, "md": 480, "lg": 640 } } }
```

| Field              | Default | Description                        |
| ------------------ | ------- | ---------------------------------- |
| `container.names`  | `[]`    | The containers children respond to |
| `container.widths` | `{}`    | The widths they respond at, in px  |

## Themes and dark mode

Neither. Like breakpoints, the widths are written into the queries, which can't use variables.

## Checks

| Check            | Level | When                                           |
| ---------------- | ----- | ---------------------------------------------- |
| `tokens-invalid` | error | A name is listed twice; a width isn't positive |

Studio shows which layouts a container gets at 400% zoom, where it can be no wider than 320px.

## Related

- [makeContainer](/guides/utils/makecontainer) - name the container
- [makeResponsive](/guides/utils/makeresponsive) - respond to the viewport instead
