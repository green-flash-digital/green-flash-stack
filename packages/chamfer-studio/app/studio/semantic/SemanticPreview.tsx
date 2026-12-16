/**
 * The semantic preview: every role drawn on what it says it's drawn on
 * (`on`), in the top bar's mode (or light and dark side by side), graded for the text size you
 * pick; then every role on every surface, so a pairing nobody declared is
 * still visible; then the roles nothing checks.
 *
 * Panels set their own `color-scheme` and paint with the roles' real CSS
 * variables, so what you see is the build's `light-dark()` output.
 */
import type { CSSProperties } from "react";

import { gradeContrast, type ContrastGrade } from "@chamfer-css/core/studio";
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import {
  CompareModesField,
  ContrastGrades,
  previewPageStyles,
  PreviewToolbar,
  TextSampleFields,
  useTextSample,
  type TextSample
} from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import type { ColorMode } from "../studio.context";
import { useStudio } from "../studio.context";
import { semanticRoles, type SemanticRole } from "./semantic";

const styles = css`
  background: white;
  color: ${makeColor("neutral-dark")};

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(4)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  .hint {
    margin: 0 0 ${makeSpace(12)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  code {
    font-family: ${makeFontFamily("mono")};
    font-size: 0.95em;
  }

  .pairs {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(440)}, 1fr));
    gap: ${makeSpace(16)};
  }

  .pair {
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    overflow: hidden;
  }

  .pair-title {
    padding: ${makeSpace(8)} ${makeSpace(12)};
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(13)};
  }

  .modes {
    display: grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
  }

  .panel {
    display: grid;
    align-content: start;
    gap: ${makeSpace(12)};
    min-height: ${makeRem(150)};
    padding: ${makeSpace(16)};
  }

  .mode-label {
    font-size: ${makeRem(11)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.75;
  }

  .sample-text {
    margin: 0;
    line-height: 1.4;
  }

  .ui-sample {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    font-size: ${makeRem(13)};
  }

  .ui-button {
    padding: ${makeSpace(4)} ${makeSpace(12)};
    border: 1px solid currentColor;
    border-radius: ${makeRem(6)};
  }

  .ui-icon {
    width: ${makeRem(16)};
    height: ${makeRem(16)};
    border-radius: 50%;
    background: currentColor;
  }

  .results {
    display: grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    border-top: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
  }

  .result {
    display: grid;
    gap: ${makeSpace(4)};
    padding: ${makeSpace(8)} ${makeSpace(12)};
    font-size: ${makeRem(12)};

    & + .result {
      border-left: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    }

    &.failing {
      background: ${makeColor("danger", { opacity: 0.08 })};
    }
  }

  .ratio {
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(14)};
  }

  .tokens {
    font-family: ${makeFontFamily("mono")};
    opacity: 0.7;
  }

  .problem {
    color: ${makeColor("danger")};
  }

  .matrix {
    border-collapse: collapse;
    font-size: ${makeRem(12)};

    th {
      padding: ${makeSpace(4)} ${makeSpace(8)};
      font-family: ${makeFontFamily("mono")};
      font-weight: ${makeFontWeight("bold")};
      text-align: left;
      white-space: nowrap;
    }

    thead th {
      text-align: center;
    }

    td {
      padding: ${makeSpace(4)};
    }
  }

  .mini {
    display: flex;
    gap: ${makeRem(2)};
  }

  .chip {
    display: grid;
    place-items: center;
    width: ${makeRem(64)};
    height: ${makeRem(44)};
    border-radius: ${makeRem(4)};
    border: 2px solid transparent;
    line-height: 1.1;

    .ratio {
      font-size: ${makeRem(11)};
    }

    &.aa {
      border-color: ${makeColor("success-600")};
    }

    &.large-only {
      border-color: ${makeColor("warning")};
    }

    &.fail {
      border-color: ${makeColor("danger")};
    }

    &.declared {
      outline: 2px dashed ${makeColor("neutral-dark")};
      outline-offset: 1px;
    }
  }

  /* In a heading's info popover: one entry per line. */
  .legend {
    display: grid;
    gap: ${makeSpace(4)};
    margin-top: ${makeSpace(8)};
    font-size: ${makeRem(12)};

    span:not(.note)::before {
      content: "";
      display: inline-block;
      width: ${makeRem(10)};
      height: ${makeRem(10)};
      margin-right: ${makeSpace(4)};
      border-radius: ${makeRem(2)};
      border: 2px solid var(--swatch);
      vertical-align: -1px;
    }
  }

  .unchecked {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(8)};
  }

  .role-chip {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(6)};
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(13)};
  }

  .dot {
    width: ${makeRem(14)};
    height: ${makeRem(14)};
    border-radius: 50%;
    border: 1px solid ${makeColor("neutral", { opacity: 0.3 })};
  }
`;

/** Paint with the roles' own variables, resolved for `mode`. */
function painted(mode: ColorMode, fg: SemanticRole, bg: SemanticRole): CSSProperties {
  return { colorScheme: mode, color: `var(${fg.cssVar})`, background: `var(${bg.cssVar})` };
}

function grade(fg: SemanticRole, bg: SemanticRole, mode: ColorMode, text?: TextSample) {
  const a = fg[mode].value;
  const b = bg[mode].value;
  return a && b ? gradeContrast(a, b, text) : null;
}

function Pair({
  role,
  on,
  text,
  modes
}: {
  role: SemanticRole;
  on: SemanticRole;
  text: TextSample;
  modes: ColorMode[];
}) {
  return (
    <PreviewItem id={`semantic.${role.name}`} className="pair">
      <div className="pair-title">
        <ItemLink id={`semantic.${role.name}`}>{role.name}</ItemLink> on{" "}
        <ItemLink id={`semantic.${on.name}`}>{on.name}</ItemLink>
      </div>
      <div className="modes">
        {modes.map((mode) => (
          <div key={mode} className="panel" style={painted(mode, role, on)}>
            {modes.length > 1 && <span className="mode-label">{mode}</span>}
            <p className="sample-text" style={{ fontSize: text.px, fontWeight: text.weight }}>
              The quick brown fox jumps over the lazy dog.
            </p>
            <div className="ui-sample">
              <span className="ui-button">Button</span>
              <span className="ui-icon" />
              <span>Borders and icons</span>
            </div>
          </div>
        ))}
      </div>
      <div className="results">
        {modes.map((mode) => {
          const g = grade(role, on, mode, text);
          return (
            <div key={mode} className={classes("result", { failing: g ? !g.aa : true })}>
              {g ? (
                <>
                  <span className="ratio">{g.ratio}:1</span>
                  <ContrastGrades grade={g} />
                </>
              ) : (
                <span className="problem">A role here names no color.</span>
              )}
              <span className="tokens">
                {role[mode].token ?? "?"} on {on[mode].token ?? "?"}
              </span>
            </div>
          );
        })}
      </div>
    </PreviewItem>
  );
}

function chipClass(g: ContrastGrade | null) {
  if (!g) return "fail";
  if (g.aa) return "aa";
  return g.nonText ? "large-only" : "fail";
}

function Matrix({
  roles,
  surfaces,
  modes
}: {
  roles: SemanticRole[];
  surfaces: SemanticRole[];
  modes: ColorMode[];
}) {
  return (
    <>
      <table className="matrix">
        <thead>
          <tr>
            <th />
            {surfaces.map((s) => (
              <th key={s.name} scope="col">
                on {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {roles
            .filter((role) => surfaces.some((s) => s.name !== role.name))
            .map((role) => (
              <tr key={role.name}>
                <th scope="row">
                  <ItemLink id={`semantic.${role.name}`}>{role.name}</ItemLink>
                </th>
                {surfaces.map((surface) => (
                  <td key={surface.name}>
                    {surface.name === role.name ? null : (
                      <div className="mini">
                        {modes.map((mode) => {
                          const g = grade(role, surface, mode);
                          return (
                            <div
                              key={mode}
                              className={classes("chip", chipClass(g), {
                                declared: role.on === surface.name
                              })}
                              style={painted(mode, role, surface)}
                              title={`${mode}: ${role.name} (${role[mode].token}) on ${surface.name} (${surface[mode].token})${g ? ` is ${g.ratio}:1` : ""}`}
                            >
                              <span>Aa</span>
                              <span className="ratio">{g ? g.ratio : "?"}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
}

function MatrixLegend({ modes }: { modes: ColorMode[] }) {
  return (
    <span className="legend">
      <span style={{ "--swatch": makeColor("success-600") } as CSSProperties}>AA text (4.5:1)</span>
      <span style={{ "--swatch": makeColor("warning") } as CSSProperties}>
        Large text and UI only (3:1)
      </span>
      <span style={{ "--swatch": makeColor("danger") } as CSSProperties}>Under 3:1</span>
      <span className="note">
        {modes.length > 1 ? "Each pair: light, then dark. " : ""}Dashed: a pair you declared with
        on.
      </span>
    </span>
  );
}

export function SemanticPreview() {
  const { css: rootCss, draft, theme, previewModes: modes } = useStudio();
  const [text, setText] = useTextSample();
  const roles = semanticRoles(rootCss, draft, theme);
  const byName = new Map(roles.map((r) => [r.name, r]));

  if (Object.keys(draft.semantic ?? {}).length === 0) {
    return <p>Add a role to see it here.</p>;
  }
  if (roles.length === 0) return <p>Building…</p>;

  const pairs = roles.flatMap((role) => {
    const on = role.on ? byName.get(role.on) : undefined;
    return on ? [{ role, on }] : [];
  });
  const surfaceNames = new Set(pairs.map((p) => p.on.name));
  const surfaces = surfaceNames.size > 0 ? roles.filter((r) => surfaceNames.has(r.name)) : roles;
  const unchecked = roles.filter((r) => !r.on && !surfaceNames.has(r.name));
  const passing = pairs.filter(({ role, on }) =>
    modes.every((mode) => grade(role, on, mode, text)?.aa)
  ).length;

  return (
    <div className={classes(previewPageStyles, styles)}>
      <PreviewToolbar>
        <TextSampleFields text={text} onChange={setText} />
        <CompareModesField />
      </PreviewToolbar>
      <p className="summary">
        {pairs.length === 0 ? (
          <>
            No role says what it&apos;s drawn on, so nothing is checked yet. Set <code>On</code> for
            text and icon roles.
          </>
        ) : (
          <>
            {passing} of {pairs.length} pairs pass AA{" "}
            {modes.length > 1 ? "in both light and dark mode" : `in ${modes[0]} mode`} at {text.px}
            px
            {text.weight >= 700 ? " bold" : ""}.
            {unchecked.length > 0 &&
              ` ${unchecked.length} ${unchecked.length === 1 ? "role isn't" : "roles aren't"} checked.`}
          </>
        )}
      </p>

      {pairs.length > 0 && (
        <>
          <h2>
            Pairs{" "}
            <InfoTip label="Pairs">
              Each role on the role it says it&apos;s drawn on. The build warns when one is under
              AA.
            </InfoTip>
          </h2>
          <div className="pairs">
            {pairs.map(({ role, on }) => (
              <Pair key={role.name} role={role} on={on} text={text} modes={modes} />
            ))}
          </div>
        </>
      )}

      <h2>
        Every role on every surface{" "}
        <InfoTip label="Every role on every surface">
          {surfaceNames.size > 0
            ? "Against every role something is drawn on, so a pairing nobody declared shows up too."
            : "Against every role, until roles say what they're drawn on."}
          <MatrixLegend modes={modes} />
        </InfoTip>
      </h2>
      <Matrix roles={roles} surfaces={surfaces} modes={modes} />

      {unchecked.length > 0 && (
        <>
          <h2>
            Not checked{" "}
            <InfoTip label="Not checked">
              Nothing is drawn on these and they don&apos;t say what they&apos;re drawn on. If one
              is text or an icon, set its <code>On</code>.
            </InfoTip>
          </h2>
          <div className="unchecked">
            {unchecked.map((role) => (
              <PreviewItem
                key={role.name}
                as="span"
                id={`semantic.${role.name}`}
                className="role-chip"
              >
                {modes.map((mode) => (
                  <span
                    key={mode}
                    className="dot"
                    style={{ colorScheme: mode, background: `var(${role.cssVar})` }}
                    title={`${mode}: ${role[mode].token}`}
                  />
                ))}
                <ItemLink id={`semantic.${role.name}`}>{role.name}</ItemLink>
              </PreviewItem>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
