import { classes } from "@green-flash/ts-utils/isomorphic";
/**
 * The foundations editor: the prefix every variable carries, the root font
 * size rem values are worked out from, and the grid sizes and space sit on
 * (and how strictly the build checks it).
 */
import { makeRem, makeSpace } from "@keylinejs/studio-tokens";
import { css } from "@linaria/core";

import { InputSelect } from "~/components/InputSelect";

import {
  EditingNote,
  editorStyles,
  FieldOverride,
  NameInput,
  NumberInput
} from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import { FieldProblems } from "../editor/Problems";
import { useSection } from "../editor/useEditTarget";
import { baseOf } from "../space/space";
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

type Check = "error" | "warn" | "off";

export function FoundationsEditor() {
  const { draft, update, theme } = useStudio();
  const { edit } = useSection("base");
  const prefixLocked = useSection("prefix").locked;
  const { grid, fontSize } = baseOf(draft, theme);
  const gridCheck = edit.get<Check>("base.gridCheck") ?? "error";
  const contrastCheck = edit.get<Check>("base.contrastCheck") ?? "warn";

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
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
            disabled={prefixLocked}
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
          <span className="field-label">
            1rem
            <FieldOverride path="base.fontSize" />
          </span>
          <div className="px">
            <NumberInput
              value={fontSize}
              label="Root font size in px"
              onChange={(n) => edit.set("base.fontSize", n)}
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
          <span className="field-label">
            Grid
            <FieldOverride path="base.grid" />
          </span>
          <div className="px">
            <NumberInput
              value={grid}
              integer
              label="Grid in px"
              onChange={(n) => edit.set("base.grid", n)}
            />
            <span>px</span>
          </div>
          <FieldProblems at="base.grid" />
        </div>
        <div className="field">
          <span className="field-label">
            Off the grid
            <FieldOverride path="base.gridCheck" />
          </span>
          <InputSelect
            dxSize="dense"
            value={gridCheck}
            aria-label="What the build does with values off the grid"
            onChange={(e) => edit.set("base.gridCheck", e.target.value)}
          >
            <option value="error">Error: the build fails</option>
            <option value="warn">Warning</option>
            <option value="off">Not checked</option>
          </InputSelect>
          <FieldProblems at="base.gridCheck" />
        </div>
      </section>

      <section>
        <h2>
          Contrast{" "}
          <InfoTip label="Contrast">
            The build checks every semantic role against what it&apos;s drawn on (4.5:1, WCAG 1.4.3)
            and the focus ring against every surface (3:1, WCAG 1.4.11), in light and dark mode.
            Choose whether falling short fails the build.
          </InfoTip>
        </h2>
        <div className="field">
          <span className="field-label">
            Too low
            <FieldOverride path="base.contrastCheck" />
          </span>
          <InputSelect
            dxSize="dense"
            value={contrastCheck}
            aria-label="What the build does when contrast is too low"
            onChange={(e) => edit.set("base.contrastCheck", e.target.value)}
          >
            <option value="error">Error: the build fails</option>
            <option value="warn">Warning</option>
            <option value="off">Not checked</option>
          </InputSelect>
          <FieldProblems at="base.contrastCheck" />
        </div>
      </section>
    </div>
  );
}
