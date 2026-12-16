/**
 * The layers editor: stacking layers, lowest first, for makeLayer. Only the
 * order is edited; each layer's z-index follows from it.
 */
import { makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { editorStyles, NameInput } from "../editor/EditorUi";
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
  addLayer,
  layerCheck,
  layersOf,
  moveLayer,
  removeLayer,
  renameLayer,
  zIndexOf
} from "./layers";

const styles = css`
  .order {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
  }

  .code {
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }
`;

const PATH = "layer";
/** Names for new layers, in a sensible order, before falling back to layer-2… */
const SUGGESTED = ["dropdown", "sticky", "overlay", "modal", "popover", "toast", "tooltip"];

export function LayersEditor() {
  const { draft, update, build } = useStudio();
  // Not themeable: read-only under a theme, edited in the default.
  const { locked } = useSection("layer");
  const layers = layersOf(draft);
  const [selectedId, select] = useSelectedItem();

  // Highest first, like a stack seen from above.
  const shown = [...layers].reverse();
  const items: ListItem[] = shown.map((name) => ({
    id: `${PATH}.${name}`,
    name,
    summary: `z-index ${zIndexOf(layers, name)}`,
    ...itemStatus(layerCheck(name, layers), build.diagnostics, `${PATH}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);
  const at = name ? layers.indexOf(name) : -1;

  return (
    <div className={classes(editorStyles, styles)}>
      {locked && (
        <p className="note">
          Layers are the same in every theme: their order decides what's drawn on top. Switch to the
          default theme to change them.
        </p>
      )}
      <fieldset className="plain" disabled={Boolean(locked)}>
        <ItemList
          title="Layers"
          label="layer"
          hint={
            <>
              What stacks on what, highest first. Each layer is a z-index 100 above the one below,
              for <code>makeLayer</code>; only the order is yours, so two layers can&apos;t tie. The
              same in every theme.
            </>
          }
          items={items}
          selected={selected}
          addLabel="Add layer"
          onAdd={() => {
            const added =
              SUGGESTED.find((n) => !layers.includes(n)) ??
              [2, 3, 4, 5, 6, 7, 8, 9].map((i) => `layer-${i}`).find((n) => !layers.includes(n)) ??
              `layer-${layers.length + 1}`;
            update((d) => addLayer(d, added));
            select(`${PATH}.${added}`);
          }}
        >
          {name && at >= 0 && (
            <div className="card" key={at}>
              <div className="card-head">
                <NameInput
                  name={name}
                  taken={layers.filter((n) => n !== name)}
                  label="Layer name"
                  onRename={(to) => {
                    update((d) => renameLayer(d, name, to));
                    select(`${PATH}.${to}`, { replace: true });
                  }}
                />
                <ButtonRegular
                  dxVariant="text"
                  dxSize="dense"
                  onClick={() => {
                    update((d) => removeLayer(d, name));
                    select(null, { replace: true });
                  }}
                  aria-label={`Remove ${name}`}
                >
                  Remove
                </ButtonRegular>
              </div>
              <div className="field">
                <span className="field-label">Order</span>
                <div className="order">
                  <ButtonRegular
                    dxVariant="outlined"
                    dxSize="dense"
                    disabled={at === layers.length - 1}
                    onClick={() => update((d) => moveLayer(d, name, 1))}
                    aria-label={`Move ${name} up`}
                  >
                    Up
                  </ButtonRegular>
                  <ButtonRegular
                    dxVariant="outlined"
                    dxSize="dense"
                    disabled={at === 0}
                    onClick={() => update((d) => moveLayer(d, name, -1))}
                    aria-label={`Move ${name} down`}
                  >
                    Down
                  </ButtonRegular>
                  <span>z-index {zIndexOf(layers, name)}</span>
                </div>
                <FieldProblems at={PATH} />
              </div>
              <p className="code">{`z-index: \${makeLayer("${name}")}`}</p>
            </div>
          )}
        </ItemList>
      </fieldset>
    </div>
  );
}
