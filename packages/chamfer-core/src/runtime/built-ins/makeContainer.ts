import { createMakeContainer, createMakeContainerQuery } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/**
 * `makeContainer("card")` → `container: card / inline-size;`, on the element
 * whose width its children respond to. Containers are named, so a query
 * never lands on whichever container happens to be nearest.
 */
export const container = defineUtil({
  name: "container",
  toVars: ({ container }) => {
    const vars: CSSVars = {};
    for (const name of container.names) vars[`name-${name}`] = name;
    for (const [width, px] of Object.entries(container.widths)) vars[`width-${width}`] = `${px}px`;
    return vars;
  },
  toUtil: createMakeContainer
});

/**
 * `makeContainerQuery({ name: "card", from: "md" })` →
 * `@container card (min-width: 480px)`. Like media queries, container
 * queries can't use var(), so this writes the widths themselves.
 */
export const containerQuery = defineUtil({
  name: "containerQuery",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeContainerQuery
});
