/**
 * The space & size editor: space as grid steps or exact values, and sizes
 * (heights of inline elements) by name. Each value says right away whether
 * it's on the grid and, for sizes, whether it's big enough to tap.
 */
import { Link } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";

import {
  EditingNote,
  editorStyles,
  FieldOverride,
  NameInput,
  NumberInput
} from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useSection } from "../editor/useEditTarget";
import type { TokensDraft } from "../studio.compile";
import { useStudio } from "../studio.context";
import {
  sizeCheck,
  baseOf,
  freeSizeName,
  gradeTarget,
  onGrid,
  removeSize,
  renameSize,
  TARGET_AA,
  TARGET_AAA
} from "./space";

const styles = css`
  .values {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(110)}, 1fr));
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(8)};
  }

  .value {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: ${makeSpace(4)};
  }

  .remove {
    border: 0;
    background: none;
    cursor: pointer;
    font-size: ${makeRem(16)};
    line-height: 1;
    opacity: 0.6;

    &:hover {
      opacity: 1;
    }
  }

  .px {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: ${makeSpace(8)};
    align-items: center;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    margin: ${makeSpace(4)} 0 0;
    font-size: ${makeRem(12)};
  }

  .ok {
    color: ${makeColor("success-700")};
  }

  .bad {
    color: ${makeColor("danger")};
  }

  .meh {
    color: ${makeColor("warning")};
  }

  a {
    color: inherit;
  }
`;

type Space = NonNullable<TokensDraft["space"]>;

/**
 * Space tokens are named by their values (4-px, 8-rem), so a theme can't
 * change them without changing its tokens: under a theme this is read-only.
 */
function SpaceEditor({ grid }: { grid: number }) {
  const { update } = useStudio();
  const { edit, why } = useSection("space");
  const space = edit.get<Space>("space") ?? { steps: 10 };
  const mode = "values" in space ? "values" : "steps";

  function setMode(next: "steps" | "values") {
    if (next === mode) return;
    update((d) => {
      d.space =
        next === "values"
          ? {
              values: Array.from(
                { length: "steps" in space ? space.steps : 10 },
                (_, i) => grid * (i + 1)
              )
            }
          : { steps: "values" in space ? space.values.length : 10 };
    });
  }

  return (
    <section>
      <fieldset className="plain" disabled={Boolean(why)}>
        {why && (
          <p className="note">
            Space can&apos;t change per theme: its tokens are named by their values (8-px), and
            every theme has to make the same tokens. Change it in the default theme.
          </p>
        )}
        <h2>
          Steps{" "}
          <InfoTip label="Steps">
            Padding, gaps and margins. On the {grid}px grid (
            <Link to="/config/foundations">change it in Foundations</Link>).
          </InfoTip>
        </h2>
        <div className="field">
          <span className="field-label">Steps</span>
          <InputSelect
            dxSize="dense"
            value={mode}
            onChange={(e) => setMode(e.target.value as "steps" | "values")}
          >
            <option value="steps">Grid steps</option>
            <option value="values">Exact values</option>
          </InputSelect>
        </div>
        {"steps" in space ? (
          <div className="field">
            <span className="field-label">How many</span>
            <div>
              <NumberInput
                value={space.steps}
                integer
                label="Number of grid steps"
                onChange={(steps) =>
                  update((d) => {
                    d.space = { steps };
                  })
                }
              />
              <p className="hint">
                {Array.from({ length: Math.min(space.steps, 4) }, (_, i) => grid * (i + 1)).join(
                  ", "
                )}
                {space.steps > 4 ? ` … ${grid * space.steps}` : ""}px
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="values">
              {space.values.map((px, i) => (
                <div key={i}>
                  <div className="value">
                    <NumberInput
                      value={px}
                      label={`Space value ${i + 1}`}
                      invalid={!onGrid(px, grid)}
                      onChange={(n) =>
                        update((d) => {
                          if (d.space && "values" in d.space) d.space.values[i] = n;
                        })
                      }
                    />
                    <button
                      type="button"
                      className="remove"
                      aria-label={`Remove ${px}px`}
                      disabled={space.values.length === 1}
                      onClick={() =>
                        update((d) => {
                          if (d.space && "values" in d.space) d.space.values.splice(i, 1);
                        })
                      }
                    >
                      ×
                    </button>
                  </div>
                  {!onGrid(px, grid) && <p className="error">Off the {grid}px grid</p>}
                </div>
              ))}
            </div>
            <ButtonRegular
              dxVariant="text"
              dxSize="dense"
              onClick={() =>
                update((d) => {
                  if (!d.space || !("values" in d.space)) return;
                  const top = Math.max(0, ...d.space.values);
                  d.space.values.push((Math.floor(top / grid) + 1) * grid);
                })
              }
            >
              Add value
            </ButtonRegular>
          </>
        )}
        <FieldProblems at="space" />
      </fieldset>
    </section>
  );
}

function SizeCard({
  name,
  px,
  names,
  grid,
  fontSize,
  steps,
  why,
  onRename,
  onRemove
}: {
  name: string;
  px: number;
  names: string[];
  grid: number;
  fontSize: number;
  steps: number[];
  /** Set when it can't be renamed or removed here (under a theme). */
  why: string | undefined;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const { edit } = useSection(PATH);
  const grade = gradeTarget(px, steps);
  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={names.filter((n) => n !== name)}
          label="Size name"
          disabled={why}
          onRename={onRename}
        />
        {!why && (
          <ButtonRegular
            dxVariant="text"
            dxSize="dense"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
          >
            Remove
          </ButtonRegular>
        )}
      </div>
      <div className="field">
        <span className="field-label">
          Height
          <FieldOverride path={`${PATH}.${name}`} />
        </span>
        <div className="px">
          <NumberInput
            value={px}
            label={`${name} in px`}
            invalid={!onGrid(px, grid)}
            onChange={(n) => edit.set(`${PATH}.${name}`, n)}
          />
          <span>px = {px / fontSize}rem</span>
        </div>
        <FieldProblems at={`${PATH}.${name}`} />
      </div>
      <p className="status">
        <span className={grade.aaa ? "ok" : grade.aa ? "meh" : "bad"}>
          {grade.aaa
            ? `Target ${TARGET_AAA}px+ (AAA)`
            : grade.aa
              ? `Target ${TARGET_AA}px+ (AA), under ${TARGET_AAA}px`
              : `Under the ${TARGET_AA}px target minimum`}
        </span>
        <span className={onGrid(px, grid) ? "ok" : "bad"}>
          {onGrid(px, grid) ? "On the grid" : `Off the ${grid}px grid`}
        </span>
      </p>
    </div>
  );
}

/** The Space section's editor: steps or exact values on the grid. */
export function SpaceStepsEditor() {
  const { draft, theme } = useStudio();
  const { why } = useSection("space");
  const { grid } = baseOf(draft, theme);
  return (
    <div className={classes(editorStyles, styles)}>
      {/* Under a theme, SpaceEditor says why it's read-only instead. */}
      {!why && <EditingNote />}
      <SpaceEditor grid={grid} />
    </div>
  );
}

const PATH = "size";

/** The Sizes section's editor: heights of inline elements, graded as targets. */
export function SizesEditor() {
  const { draft, update, theme } = useStudio();
  const { edit, why, problems, setHere } = useSection(PATH);
  const { grid, fontSize } = baseOf(draft, theme);
  const sizes = edit.get<Record<string, number>>(PATH) ?? {};
  const names = Object.keys(sizes);
  const space = edit.get<Space>("space") ?? { steps: 10 };
  const steps =
    "values" in space
      ? space.values
      : Array.from({ length: space.steps }, (_, i) => grid * (i + 1));
  const [selectedId, select] = useSelectedItem();

  const items: ListItem[] = names.map((name) => ({
    id: `${PATH}.${name}`,
    name,
    summary: `${sizes[name]}px${setHere(`${PATH}.${name}`)}`,
    ...itemStatus(sizeCheck(sizes[name], grid, steps), problems, `${PATH}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <ItemList
        title="Sizes"
        label="size"
        hint={
          <>
            Heights of inline elements (button, input), used with <code>makeSize</code>.
          </>
        }
        items={items}
        selected={selected}
        addLabel="Add size"
        addDisabled={why}
        onAdd={() => {
          const added = freeSizeName(draft);
          update((d) => {
            d.size ??= {};
            d.size[added] = Math.ceil(TARGET_AAA / grid) * grid;
          });
          select(`${PATH}.${added}`);
        }}
      >
        {name && sizes[name] !== undefined && (
          <SizeCard
            // By position, so a rename doesn't remount the form.
            key={names.indexOf(name)}
            name={name}
            px={sizes[name]}
            names={names}
            grid={grid}
            fontSize={fontSize}
            steps={steps}
            why={why}
            onRename={(to) => {
              update((d) => renameSize(d, name, to));
              select(`${PATH}.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeSize(d, name));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
    </div>
  );
}
