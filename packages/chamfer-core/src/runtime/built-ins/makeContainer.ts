import { type CSSVars, type TokenMap, type CreateMake, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

/** "name-card" | "width-md" | … → "card" | … */
type ContainerOf<K> = K extends `name-${infer N}` ? N : never;
/** "name-card" | "width-md" | … → "md" | … */
type WidthOf<K> = K extends `width-${infer W}` ? W : never;

export type MakeContainer<T extends TokenMap = TokenMap> = (
  name: ContainerOf<T["container"]>
) => string;

/** `makeContainer("card")` → `container: card / inline-size;` */
export const createMakeContainer: CreateMake<MakeContainer> = (vars) => (name) => {
  if (vars[`name-${name}`] === undefined) throw new Error(`No container named "${name}"`);
  return `container: ${name} / inline-size;`;
};

export type MakeContainerQuery<T extends TokenMap = TokenMap> = (query: {
  name: ContainerOf<T["container"]>;
  from?: WidthOf<T["container"]>;
  to?: WidthOf<T["container"]>;
}) => string;

/**
 * `makeContainerQuery({ name: "card", from: "md" })` →
 * `@container card (min-width: 480px)`. Like media queries, container
 * queries can't use var(), so this writes the widths themselves.
 */
/** What `makeContainerQuery` needs at runtime: tokens.json `container`, as it is. */
export type ContainerQueryData = { names: string[]; widths: Record<string, number> };

export const createMakeContainerQuery: CreateMake<
  MakeContainerQuery,
  CSSVars,
  ContainerQueryData
> =
  (_vars, { data: { names, widths } }) =>
  ({ name, from, to }) => {
    if (!names.includes(name)) throw new Error(`No container named "${name}"`);
    const px = (width: string) => {
      const value = widths[width];
      if (value === undefined) throw new Error(`No container width named "${width}"`);
      return value;
    };
    const min = from ? `(min-width: ${px(from)}px)` : undefined;
    const max = to ? `(max-width: ${px(to) - 1}px)` : undefined;
    if (!min && !max) throw new Error("makeContainerQuery needs `from`, `to` or both");
    return `@container ${name} ${[min, max].filter(Boolean).join(" and ")}`;
  };

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/**
 * `makeContainer("card")` → `container: card / inline-size;`, on the element
 * whose width its children respond to. Containers are named, so a query
 * never lands on whichever container happens to be nearest.
 */
export const container: UtilDefinition<CSSVars, MakeContainer> = {
  name: "container",
  toVars: ({ container }) => {
    const vars: CSSVars = {};
    for (const name of container.names) vars[`name-${name}`] = name;
    for (const [width, px] of Object.entries(container.widths)) vars[`width-${width}`] = `${px}px`;
    return vars;
  },
  toUtil: createMakeContainer
};

/**
 * `makeContainerQuery({ name: "card", from: "md" })` →
 * `@container card (min-width: 480px)`. Like media queries, container
 * queries can't use var(), so this writes the widths themselves.
 */
export const containerQuery: UtilDefinition<CSSVars, MakeContainerQuery, ContainerQueryData> = {
  name: "containerQuery",
  toVars: () => ({}),
  toData: ({ container }) => ({ names: container.names, widths: container.widths }),
  toUtil: createMakeContainerQuery
};
