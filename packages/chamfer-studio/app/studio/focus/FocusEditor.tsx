/**
 * The focus ring editor: one outline for every focusable element, for
 * makeFocusRing. Its color names a semantic role (so it follows light and
 * dark) or a palette color. Themeable: edits follow the top bar's theme;
 * adding or removing the ring is the default's call.
 */
import { makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";

import { colorTokens } from "../color/palette";
import { EditingNote, editorStyles, FieldOverride, NumberInput } from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import { FieldProblems } from "../editor/Problems";
import { useSection } from "../editor/useEditTarget";
import { semanticRoles } from "../semantic/semantic";
import { useStudio } from "../studio.context";
import {
  focusRingOf,
  removeFocusRing,
  setFocusRing,
  suggestedRingColor,
  surfacesOf
} from "./focus";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    white-space: nowrap;
  }

  .field {
    grid-template-columns: ${makeRem(96)} minmax(0, 1fr);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .code {
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  .empty {
    margin: 0;
    font-size: ${makeRem(13)};
  }
`;

export function FocusEditor() {
  const { draft, update, css: rootCss, theme } = useStudio();
  const { edit, why } = useSection("focusRing");
  const ring = focusRingOf(draft, theme);
  const roles = rootCss ? semanticRoles(rootCss, draft, theme) : [];
  const surfaces = surfacesOf(roles);
  const colors = rootCss
    ? colorTokens(rootCss, draft.prefix ?? "", theme, "light").map((t) => t.token)
    : [];

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <section>
        <div className="head">
          <h2>
            Focus ring{" "}
            <InfoTip label="Focus ring">
              The outline keyboard users follow from control to control. Put{" "}
              <code>makeFocusRing()</code> in <code>:focus-visible</code> so it shows for the
              keyboard, not for mouse clicks. It&apos;s an outline, so it follows rounded corners
              and still shows in Windows High Contrast. Themes can change it.
            </InfoTip>
          </h2>
          {ring ? (
            !why && (
              <ButtonRegular
                dxVariant="text"
                dxSize="dense"
                onClick={() => update((d) => removeFocusRing(d))}
              >
                Remove
              </ButtonRegular>
            )
          ) : (
            <ButtonRegular
              dxVariant="outlined"
              dxSize="dense"
              disabled={Boolean(why) || (roles.length === 0 && colors.length === 0)}
              title={why}
              onClick={() =>
                update((d) => setFocusRing(d, { color: suggestedRingColor(roles, colors) }))
              }
            >
              Add focus ring
            </ButtonRegular>
          )}
        </div>

        {!ring && (
          <p className="empty">
            No focus ring yet. Without one, each browser draws its own, which may not show against
            your colors.
          </p>
        )}

        {ring && (
          <div className="card">
            <div className="field">
              <span className="field-label">
                Color
                <FieldOverride path="focusRing.color" />
              </span>
              <InputSelect
                dxSize="dense"
                value={ring.color}
                aria-label="Focus ring color"
                onChange={(e) => edit.set("focusRing.color", e.target.value)}
              >
                {!roles.some((r) => r.name === ring.color) && !colors.includes(ring.color) && (
                  <option value={ring.color}>{ring.color || "Pick a color"}</option>
                )}
                {roles.length > 0 && (
                  <optgroup label="Roles (follow light and dark)">
                    {roles
                      .filter((r) => !surfaces.includes(r))
                      .map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                  </optgroup>
                )}
                <optgroup label="Palette colors">
                  {colors.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </optgroup>
              </InputSelect>
              <FieldProblems at="focusRing.color" />
            </div>
            <div className="field">
              <span className="field-label">
                Width
                <FieldOverride path="focusRing.width" />
              </span>
              <div className="px">
                <NumberInput
                  value={ring.width}
                  min={1}
                  allowMin
                  label="Focus ring width in px"
                  onChange={(width) => edit.set("focusRing.width", width)}
                />
                <span>px</span>
              </div>
              <FieldProblems at="focusRing.width" />
            </div>
            <div className="field">
              <span className="field-label">
                Offset
                <FieldOverride path="focusRing.offset" />
              </span>
              <div className="px">
                <NumberInput
                  value={ring.offset}
                  min={0}
                  allowMin
                  label="Focus ring offset in px"
                  onChange={(offset) => edit.set("focusRing.offset", offset)}
                />
                <span>px out</span>
              </div>
              <FieldProblems at="focusRing.offset" />
            </div>
            <p className="code">{"&:focus-visible { ${makeFocusRing()} }"}</p>
          </div>
        )}
      </section>
    </div>
  );
}
