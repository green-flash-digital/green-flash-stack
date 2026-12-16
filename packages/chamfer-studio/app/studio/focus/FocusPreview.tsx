/**
 * The focus ring preview: the ring on every surface role, in the modes the
 * toolbar shows, drawn with the build's own variables (so themes show), on
 * a button at each of your sizes, an input, a link and an inset row, with
 * its contrast against that surface. Then real controls to tab through.
 *
 * - WCAG 2.4.7 Focus Visible (AA): keyboard focus is always visible.
 * - WCAG 1.4.11 Non-text Contrast (AA): the ring has 3:1 against what it
 *   sits on.
 * - WCAG 2.4.13 Focus Appearance (AAA): at least a 2px ring around the
 *   control, with 3:1 between focused and not.
 */
import { gradeContrast } from "@chamfer-css/core/studio";
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { colorTokens } from "../color/palette";
import { CompareModesField, previewPageStyles, PreviewToolbar } from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { semanticRoles, type SemanticRole } from "../semantic/semantic";
import { sizeTokens } from "../space/space";
import { useStudio, type ColorMode } from "../studio.context";
import {
  FOCUS_RING_MIN_CONTRAST,
  focusRingCheck,
  focusRingOf,
  ringColorIn,
  ringVars,
  surfacesOf
} from "./focus";

const styles = css`
  background: white;
  color: ${makeColor("neutral-dark")};

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(12)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  code,
  .mono {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  .panels {
    display: grid;
    gap: ${makeSpace(16)};
  }

  .panel {
    display: grid;
    gap: ${makeSpace(16)};
    padding: ${makeSpace(24)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
    border-radius: ${makeRem(8)};
  }

  .panel-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: ${makeSpace(8)};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("semi-bold")};
  }

  .grade {
    padding: ${makeRem(2)} ${makeSpace(8)};
    border-radius: ${makeRem(4)};
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
    font-weight: normal;
    background: ${makeColor("success-100")};
    color: ${makeColor("success-900")};

    &.fail {
      background: ${makeColor("danger-100")};
      color: ${makeColor("neutral-dark")};
    }
  }

  .samples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${makeSpace(24)};
  }

  /* Samples drawn as focused, with the ring's own variables. */
  .ring {
    outline: var(--ring-width) solid var(--ring-color);
    outline-offset: var(--ring-offset);
  }

  .ring-inset {
    outline: var(--ring-width) solid var(--ring-color);
    outline-offset: calc(-1 * (var(--ring-width) + var(--ring-offset)));
  }

  .button {
    display: inline-flex;
    align-items: center;
    padding: 0 ${makeSpace(16)};
    border: 1px solid currentColor;
    border-radius: ${makeRem(6)};
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: ${makeRem(14)};
  }

  .input {
    display: inline-flex;
    align-items: center;
    width: ${makeRem(160)};
    height: ${makeRem(36)};
    padding: 0 ${makeSpace(12)};
    border: 1px solid currentColor;
    border-radius: ${makeRem(6)};
    font-size: ${makeRem(14)};
    opacity: 0.85;
  }

  .link {
    color: inherit;
    font-size: ${makeRem(14)};
    text-decoration: underline;
  }

  .list {
    display: grid;
    width: ${makeRem(180)};
    overflow: hidden;
    border: 1px solid currentColor;
    border-radius: ${makeRem(6)};
    font-size: ${makeRem(13)};

    span {
      padding: ${makeSpace(8)} ${makeSpace(12)};
    }
  }

  /* Real controls: the ring only on :focus-visible, as in an app. */
  .try {
    :focus-visible {
      outline: var(--ring-width) solid var(--ring-color);
      outline-offset: var(--ring-offset);
    }

    .button {
      height: ${makeRem(40)};
      cursor: pointer;
    }
  }

  ul.notes {
    margin: 0;
    padding-left: ${makeSpace(16)};
    font-size: ${makeRem(13)};
    line-height: 1.5;

    li + li {
      margin-top: ${makeSpace(8)};
    }
  }
`;

/** A surface to draw on: a role, or the plain page when no role is a surface. */
type Surface = { name: string; cssVar?: string; text?: SemanticRole };

export function FocusPreview() {
  const { css: rootCss, draft, theme, previewModes } = useStudio();
  if (!rootCss) return <p>Building…</p>;
  const prefix = draft.prefix ?? "";
  const ring = focusRingOf(draft, theme);
  if (!ring) return <p>Add a focus ring to see it on your surfaces.</p>;

  const roles = semanticRoles(rootCss, draft, theme);
  const palette = {
    light: colorTokens(rootCss, prefix, theme, "light"),
    dark: colorTokens(rootCss, prefix, theme, "dark")
  };
  const vars = ringVars(prefix);
  const ringStyle = {
    "--ring-color": vars.color,
    "--ring-width": vars.width,
    "--ring-offset": vars.offset
  } as React.CSSProperties;
  const surfaces: Surface[] = surfacesOf(roles).map((s) => ({
    name: s.name,
    cssVar: s.cssVar,
    text: roles.find((r) => r.on === s.name)
  }));
  const shown = surfaces.length > 0 ? surfaces : [{ name: "page" }];
  const sizes = sizeTokens(rootCss, prefix, theme);
  const heights = sizes.length > 0 ? sizes.map((s) => s.px) : [40];
  const check = focusRingCheck(ring, roles, palette);

  const grade = (surface: Surface, mode: ColorMode) => {
    const color = ringColorIn(ring.color, mode, roles, palette);
    const bg =
      surfaces.length > 0 ? roles.find((r) => r.name === surface.name)?.[mode].value : undefined;
    const fallback = mode === "light" ? "#ffffff" : "#000000";
    return color ? gradeContrast(color.value, bg ?? fallback) : null;
  };

  return (
    <div className={classes(previewPageStyles, styles)} style={ringStyle}>
      <PreviewToolbar>
        <CompareModesField />
      </PreviewToolbar>
      <p className="summary">
        A {ring.width}px ring in <strong>{ring.color}</strong>, {ring.offset}px out. {check.label}.
      </p>

      <h2>
        On your surfaces{" "}
        <InfoTip label="On your surfaces">
          The ring sits on whatever is behind the control, so it needs {FOCUS_RING_MIN_CONTRAST}:1
          against every surface (roles something else is drawn on), in every mode (WCAG 1.4.11).
          Each panel paints with the role&apos;s real CSS. The last sample is inset, for rows a
          container clips.
        </InfoTip>
      </h2>
      <div className="panels">
        {previewModes.flatMap((mode) =>
          shown.map((surface) => {
            const g = grade(surface, mode);
            return (
              <div
                key={`${mode}-${surface.name}`}
                className="panel"
                style={{
                  colorScheme: mode,
                  background: surface.cssVar
                    ? `var(${surface.cssVar})`
                    : mode === "light"
                      ? "white"
                      : "black",
                  color: surface.text
                    ? `var(${surface.text.cssVar})`
                    : mode === "light"
                      ? "black"
                      : "white"
                }}
              >
                <div className="panel-head">
                  <span>
                    {surface.name} · {mode}
                  </span>
                  {g && (
                    <span
                      className={classes("grade", { fail: !g.nonText })}
                      title={`Focus rings need ${FOCUS_RING_MIN_CONTRAST}:1 against what they sit on (WCAG 1.4.11)`}
                    >
                      {g.ratio}:1 {g.nonText ? "passes" : `needs ${FOCUS_RING_MIN_CONTRAST}:1`}
                    </span>
                  )}
                </div>
                <div className="samples">
                  {heights.map((h) => (
                    <span key={h} className="button ring" style={{ height: h }}>
                      {h}px
                    </span>
                  ))}
                  <span className="input ring">Input</span>
                  <span className="link ring">A link</span>
                  <span className="list">
                    <span>First row</span>
                    <span className="ring-inset">Inset row</span>
                    <span>Last row</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <h2>
        Try it{" "}
        <InfoTip label="Try it">
          Real controls: click into the preview and press Tab. The ring shows for the keyboard
          (:focus-visible), not for mouse clicks.
        </InfoTip>
      </h2>
      <div className="samples try">
        <button type="button" className="button">
          Save
        </button>
        <button type="button" className="button">
          Cancel
        </button>
        <a className="link" href="#try">
          A link
        </a>
        <input className="input" aria-label="A text field" placeholder="A text field" />
      </div>

      <h2>
        Keep in mind{" "}
        <InfoTip label="Keep in mind">
          What the ring handles for you, and what it can&apos;t.
        </InfoTip>
      </h2>
      <ul className="notes">
        <li>
          <strong>Never remove focus without a replacement (WCAG 2.4.7, AA).</strong>{" "}
          <code>outline: none</code> on its own leaves keyboard users lost. Put{" "}
          <code>makeFocusRing()</code> in <code>:focus-visible</code> on everything focusable.
        </li>
        <li>
          <strong>An outline survives forced colors.</strong> In Windows High Contrast, box-shadow
          rings disappear and outlines take the system&apos;s highlight color, which is why the ring
          is an outline.
        </li>
        <li>
          <strong>The ring can be covered (WCAG 2.4.11, AA).</strong> A sticky header can hide the
          control someone tabs to; see Layers for <code>scroll-padding</code>.
        </li>
        <li>
          <strong>Clipped containers cut the ring off.</strong> Inside <code>overflow: hidden</code>{" "}
          (lists, cards, tables), use <code>makeFocusRing({"{ inset: true }"})</code> so it draws
          inside the element.
        </li>
      </ul>
    </div>
  );
}
