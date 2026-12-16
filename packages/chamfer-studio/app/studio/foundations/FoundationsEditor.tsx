/**
 * The foundations editor: the prefix every variable carries, the root font
 * size rem values are worked out from, and the grid sizes and space sit on
 * (and how strictly the build checks it).
 */
import { makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { InputSelect } from "~/components/InputSelect";

import { editorStyles, NameInput, NumberInput, PreviewingNote } from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import { FieldProblems } from "../editor/Problems";
import { baseOf } from "../space/space";
import type { TokensDraft } from "../studio.compile";
import { useStudio } from "../studio.context";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
  }

  .field {
    grid-template-columns: ${makeRem(96)} minmax(0, 1fr);
  }
`;

type GridCheck = "error" | "warn" | "off";
type Base = { fontSize?: number; grid?: number; gridCheck?: GridCheck };

export function FoundationsEditor() {
  const { draft, update } = useStudio();
  const { grid, fontSize } = baseOf(draft, "default");
  const gridCheck: GridCheck = (draft.base as Base | undefined)?.gridCheck ?? "error";
  const setBase = (recipe: (base: Base) => void) =>
    update((d: TokensDraft) => {
      d.base ??= {};
      recipe(d.base as Base);
    });

  return (
    <div className={classes(editorStyles, styles)}>
      <PreviewingNote />
      <section>
        <h2>
          Prefix{" "}
          <InfoTip label="Prefix">
            Starts every CSS variable the build writes (--{draft.prefix ?? "prefix"}-color-primary),
            so they can&apos;t clash with anyone else&apos;s. Changing it renames every variable.
          </InfoTip>
        </h2>
        <div className="field">
          <span className="field-label">Prefix</span>
          <NameInput
            name={draft.prefix ?? ""}
            taken={[]}
            label="Prefix"
            onRename={(prefix) =>
              update((d) => {
                d.prefix = prefix;
              })
            }
          />
          <FieldProblems at="prefix" />
        </div>
      </section>

      <section>
        <h2>
          Root font size{" "}
          <InfoTip label="Root font size">
            What 1rem is in px. Sizes and space are written in rem too (px ÷ this), so they grow
            with the browser&apos;s text-size setting. Browsers default to 16px.
          </InfoTip>
        </h2>
        <div className="field">
          <span className="field-label">1rem</span>
          <div className="px">
            <NumberInput
              value={fontSize}
              label="Root font size in px"
              onChange={(n) =>
                setBase((b) => {
                  b.fontSize = n;
                })
              }
            />
            <span>px</span>
          </div>
          <FieldProblems at="base.fontSize" />
        </div>
      </section>

      <section>
        <h2>
          Grid{" "}
          <InfoTip label="Grid">
            The baseline grid in px. Space steps are multiples of it, and sizes and exact space
            values are checked against it. 4 suits dense tools; 8 suits roomier sites.
          </InfoTip>
        </h2>
        <div className="field">
          <span className="field-label">Grid</span>
          <div className="px">
            <NumberInput
              value={grid}
              integer
              label="Grid in px"
              onChange={(n) =>
                setBase((b) => {
                  b.grid = n;
                })
              }
            />
            <span>px</span>
          </div>
          <FieldProblems at="base.grid" />
        </div>
        <div className="field">
          <span className="field-label">Off the grid</span>
          <InputSelect
            dxSize="dense"
            value={gridCheck}
            aria-label="What the build does with values off the grid"
            onChange={(e) =>
              setBase((b) => {
                b.gridCheck = e.target.value as GridCheck;
              })
            }
          >
            <option value="error">Error: the build fails</option>
            <option value="warn">Warning</option>
            <option value="off">Not checked</option>
          </InputSelect>
          <FieldProblems at="base.gridCheck" />
        </div>
      </section>
    </div>
  );
}
