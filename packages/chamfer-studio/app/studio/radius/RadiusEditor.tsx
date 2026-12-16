/**
 * The radius editor: corner radii by name, in px (9999 for a pill), for
 * makeRadius. Themeable; this edits the default's.
 */
import { makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { editorStyles, NameInput, NumberInput, PreviewingNote } from "../editor/EditorUi";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { freePxName, removePx, renamePx } from "../space/space";
import { useStudio } from "../studio.context";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    white-space: nowrap;
  }

  .code {
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }
`;

const PATH = "radius";
/** Names for new radii, in order, before falling back to radius-2… */
const NAMES = ["sm", "md", "lg", "xl", "full"];
export const PILL = 9999;

export const radiiOf = (draft: { radius?: Record<string, number> }) => draft.radius ?? {};

export function RadiusEditor() {
  const { draft, update, build } = useStudio();
  const radii = radiiOf(draft as { radius?: Record<string, number> });
  const names = Object.keys(radii);
  const [selectedId, select] = useSelectedItem();

  const items: ListItem[] = names.map((name) => ({
    id: `${PATH}.${name}`,
    name,
    summary: radii[name] >= PILL ? "pill" : `${radii[name]}px`,
    ...itemStatus(
      { status: "ok", label: radii[name] >= PILL ? "A pill" : `${radii[name]}px` },
      build.diagnostics,
      `${PATH}.${name}`
    )
  }));
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);

  return (
    <div className={classes(editorStyles, styles)}>
      <PreviewingNote />
      <ItemList
        title="Radius"
        label="radius"
        hint={
          <>
            Corner radii in px, for <code>makeRadius</code>. 9999 makes a pill at any height. Themes
            can change them.
          </>
        }
        items={items}
        selected={selected}
        addLabel="Add radius"
        onAdd={() => {
          const added =
            NAMES.find((n) => !names.includes(n)) ?? freePxName(draft, "radius", "radius");
          const largest = Math.max(0, ...Object.values(radii).filter((px) => px < PILL));
          update((d) => {
            const target = d as { radius?: Record<string, number> };
            target.radius ??= {};
            target.radius[added] = added === "full" ? PILL : largest + 4;
          });
          select(`${PATH}.${added}`);
        }}
      >
        {name && radii[name] !== undefined && (
          <div className="card" key={names.indexOf(name)}>
            <div className="card-head">
              <NameInput
                name={name}
                taken={names.filter((n) => n !== name)}
                label="Radius name"
                onRename={(to) => {
                  update((d) => renamePx(d, "radius", name, to));
                  select(`${PATH}.${to}`, { replace: true });
                }}
              />
              <ButtonRegular
                dxVariant="text"
                dxSize="dense"
                onClick={() => {
                  update((d) => removePx(d, "radius", name));
                  select(null, { replace: true });
                }}
                aria-label={`Remove ${name}`}
              >
                Remove
              </ButtonRegular>
            </div>
            <div className="field">
              <span className="field-label">Radius</span>
              <div className="px">
                <NumberInput
                  value={radii[name]}
                  min={0}
                  allowMin
                  label={`${name} radius in px`}
                  onChange={(px) =>
                    update((d) => {
                      const target = d as { radius?: Record<string, number> };
                      if (target.radius) target.radius[name] = px;
                    })
                  }
                />
                <span>px</span>
              </div>
              <FieldProblems at={`${PATH}.${name}`} />
            </div>
            <p className="code">{`border-radius: \${makeRadius("${name}")}`}</p>
          </div>
        )}
      </ItemList>
    </div>
  );
}
