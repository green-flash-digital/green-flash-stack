/**
 * The space & size editor: space as grid steps or exact values, and sizes
 * (heights of inline elements) by name. Each value says right away whether
 * it's on the grid and, for sizes, whether it's big enough to tap.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";
import { InputText } from "~/components/InputText";

import { editorStyles, NameInput, PreviewingNote } from "../editor/EditorUi";
import { useStudio } from "../studio.context";
import {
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
    font-family: ${makeFontFamily("consolas")};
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

/** A px field that only commits positive numbers (integers if `integer`). */
function PxInput({
  value,
  onChange,
  label,
  integer = false,
  invalid = false
}: {
  value: number;
  onChange: (px: number) => void;
  label: string;
  integer?: boolean;
  invalid?: boolean;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <InputText
      dxSize="dense"
      dxType="number"
      min={1}
      step={integer ? 1 : "any"}
      value={text}
      aria-label={label}
      aria-invalid={invalid}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== "" && n > 0 && (!integer || Number.isInteger(n))) onChange(n);
      }}
      onBlur={() => setText(String(value))}
    />
  );
}

function SpaceEditor({ grid }: { grid: number }) {
  const { draft, update } = useStudio();
  const space = draft.space ?? { steps: 10 };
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
      <h2>Space</h2>
      <p className="hint">
        Padding, gaps and margins. On the {grid}px grid (
        <Link to="/config/base">change it in Base</Link>).
      </p>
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
            <PxInput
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
                  <PxInput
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
    </section>
  );
}

function SizeCard({
  name,
  px,
  names,
  grid,
  fontSize,
  steps
}: {
  name: string;
  px: number;
  names: string[];
  grid: number;
  fontSize: number;
  steps: number[];
}) {
  const { update } = useStudio();
  const grade = gradeTarget(px, steps);
  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={names.filter((n) => n !== name)}
          label="Size name"
          onRename={(to) => update((d) => renameSize(d, name, to))}
        />
        <ButtonRegular
          dxVariant="text"
          dxSize="dense"
          onClick={() => update((d) => removeSize(d, name))}
          aria-label={`Remove ${name}`}
        >
          Remove
        </ButtonRegular>
      </div>
      <div className="field">
        <span className="field-label">Height</span>
        <div className="px">
          <PxInput
            value={px}
            label={`${name} in px`}
            invalid={!onGrid(px, grid)}
            onChange={(n) =>
              update((d) => {
                if (d.size) d.size[name] = n;
              })
            }
          />
          <span>px = {px / fontSize}rem</span>
        </div>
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

export function SpaceSizeEditor() {
  const { draft, update } = useStudio();
  const { grid, fontSize } = baseOf(draft, "default");
  const sizes = draft.size ?? {};
  const names = Object.keys(sizes);
  const space = draft.space ?? { steps: 10 };
  const steps =
    "values" in space
      ? space.values
      : Array.from({ length: space.steps }, (_, i) => grid * (i + 1));

  return (
    <div className={classes(editorStyles, styles)}>
      <PreviewingNote />
      <SpaceEditor grid={grid} />
      <section>
        <h2>Sizes</h2>
        <p className="hint">
          Heights of inline elements (button, input), used with <code>makeSize</code>.
        </p>
        {names.map((name, i) => (
          // By position, so a rename doesn't remount the card.
          <SizeCard
            key={i}
            name={name}
            px={sizes[name]}
            names={names}
            grid={grid}
            fontSize={fontSize}
            steps={steps}
          />
        ))}
        <ButtonRegular
          dxVariant="outlined"
          dxSize="dense"
          onClick={() =>
            update((d) => {
              d.size ??= {};
              d.size[freeSizeName(d)] = Math.ceil(TARGET_AAA / grid) * grid;
            })
          }
        >
          Add size
        </ButtonRegular>
      </section>
    </div>
  );
}
