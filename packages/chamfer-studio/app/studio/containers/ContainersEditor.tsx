/**
 * The containers editor: named containers (makeContainer) and the widths
 * their children respond at (makeContainerQuery). Two lists, like Type.
 */
import { makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { ranges, responsiveCall } from "../breakpoints/breakpoints";
import { editorStyles, NameInput, NumberInput } from "../editor/EditorUi";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useSection } from "../editor/useEditTarget";
import { useStudio } from "../studio.context";
import {
  addName,
  containersOf,
  freeName,
  removeName,
  removeWidth,
  renameName,
  renameWidth,
  setWidth,
  widthCheck,
  WIDTH_NAMES,
  widthList
} from "./containers";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    white-space: nowrap;
  }

  .code {
    display: grid;
    gap: ${makeSpace(4)};
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }
`;

const NAMES = "container.names";
const WIDTHS = "container.widths";

/** The container query for a width's range, named for `name`. */
const queryCall = (call: string, name: string) =>
  call.replace("makeResponsive({ ", `makeContainerQuery({ name: "${name}", `);

function Card({
  name,
  taken,
  label,
  onRename,
  onRemove,
  children
}: {
  name: string;
  taken: string[];
  label: string;
  onRename: (to: string) => void;
  onRemove: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="card-head">
        <NameInput name={name} taken={taken} label={label} onRename={onRename} />
        <ButtonRegular
          dxVariant="text"
          dxSize="dense"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          Remove
        </ButtonRegular>
      </div>
      {children}
    </div>
  );
}

export function ContainersEditor() {
  const { draft, update, build } = useStudio();
  // Not themeable: read-only under a theme, edited in the default.
  const { locked } = useSection("container");
  const containers = containersOf(draft);
  const { names, widths } = containers;
  const widthNames = Object.keys(widths);
  const sorted = widthList(containers);
  const [selectedId, select] = useSelectedItem();

  const nameItems: ListItem[] = names.map((name) => ({
    id: `${NAMES}.${name}`,
    name,
    summary: `makeContainer("${name}")`,
    ...itemStatus(
      { status: "ok", label: "A named container" },
      build.diagnostics,
      `${NAMES}.${name}`
    )
  }));
  const widthItems: ListItem[] = widthNames.map((name) => ({
    id: `${WIDTHS}.${name}`,
    name,
    summary: `${widths[name]}px`,
    ...itemStatus(widthCheck(name, widths[name], sorted), build.diagnostics, `${WIDTHS}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    [...nameItems, ...widthItems].map((i) => i.id)
  );
  const name = selected?.startsWith(`${NAMES}.`) ? selected.slice(NAMES.length + 1) : undefined;
  const width = selected?.startsWith(`${WIDTHS}.`) ? selected.slice(WIDTHS.length + 1) : undefined;
  const example = names[0] ?? "card";
  const range = width ? ranges(sorted).find((r) => r.from?.name === width) : undefined;

  return (
    <div className={classes(editorStyles, styles)}>
      {locked && (
        <p className="note">
          Containers are the same in every theme: their widths are written into each query. Switch
          to the default theme to change them.
        </p>
      )}
      <fieldset className="plain" disabled={Boolean(locked)}>
        <ItemList
          title="Containers"
          label="container"
          hint={
            <>
              Elements whose children respond to their width. Put <code>makeContainer</code> on the
              element; queries name it, so one never lands on whichever container is nearest. The
              same in every theme.
            </>
          }
          items={nameItems}
          selected={name ? selected : undefined}
          addLabel="Add container"
          onAdd={() => {
            const added = freeName(names, "card");
            update((d) => addName(d, added));
            select(`${NAMES}.${added}`);
          }}
        >
          {name && (
            <Card
              key={names.indexOf(name)}
              name={name}
              taken={names.filter((n) => n !== name)}
              label="Container name"
              onRename={(to) => {
                update((d) => renameName(d, name, to));
                select(`${NAMES}.${to}`, { replace: true });
              }}
              onRemove={() => {
                update((d) => removeName(d, name));
                select(null, { replace: true });
              }}
            >
              <p className="code">{`makeContainer("${name}")`}</p>
              <FieldProblems at={NAMES} />
            </Card>
          )}
        </ItemList>

        <ItemList
          title="Widths"
          label="width"
          hint={
            <>
              Where a container&apos;s children change layout, for <code>makeContainerQuery</code>.
              Each is where a layout starts.
            </>
          }
          items={widthItems}
          selected={width ? selected : undefined}
          addLabel="Add width"
          onAdd={() => {
            const widest = Math.max(0, ...Object.values(widths));
            const added =
              WIDTH_NAMES.find((n) => !widthNames.includes(n)) ?? freeName(widthNames, "width");
            update((d) => setWidth(d, added, widest + 160));
            select(`${WIDTHS}.${added}`);
          }}
        >
          {width && widths[width] !== undefined && (
            <Card
              key={widthNames.indexOf(width)}
              name={width}
              taken={widthNames.filter((n) => n !== width)}
              label="Width name"
              onRename={(to) => {
                update((d) => renameWidth(d, width, to));
                select(`${WIDTHS}.${to}`, { replace: true });
              }}
              onRemove={() => {
                update((d) => removeWidth(d, width));
                select(null, { replace: true });
              }}
            >
              <div className="field">
                <span className="field-label">Width</span>
                <div className="px">
                  <NumberInput
                    value={widths[width]}
                    integer
                    label={`${width} width in px`}
                    onChange={(px) => update((d) => setWidth(d, width, px))}
                  />
                  <span>px and wider</span>
                </div>
                <FieldProblems at={`${WIDTHS}.${width}`} />
              </div>
              {range && <p className="code">{queryCall(responsiveCall(range), example)}</p>}
            </Card>
          )}
        </ItemList>
      </fieldset>
    </div>
  );
}
