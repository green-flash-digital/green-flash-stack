/**
 * The typography preview: every text style as a specimen, set with the
 * build's own variables, in your text colors in the top bar's mode (or light
 * and dark side by side) and
 * graded for contrast at the style's own size and weight; its size, line
 * height and tracking checked; a WCAG 1.4.12 text-spacing switch to see it
 * survive users' spacing overrides; and each font in its weights, with a
 * warning when the browser doesn't have the typeface (specimens then fall
 * back).
 */
import { useState, type CSSProperties } from "react";

import { gradeContrast } from "@chamfer-css/core/color";
import { cssVarName } from "@chamfer-css/core/runtime";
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
  PreviewToolbar
} from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { semanticRoles, type SemanticRole } from "../semantic/semantic";
import type { ColorMode } from "../studio.context";
import { useStudio } from "../studio.context";
import { useFontAvailability } from "./StudioFonts";
import {
  BODY_LINE_HEIGHT,
  letterSpacingEm,
  FONT_WEIGHTS,
  typographyOf,
  gradeText,
  textVars,
  type TextStyle
} from "./typography";

const BLACK_ON_WHITE = "__bw";

/** WCAG 1.4.12: what users may set, which text must survive without loss. */
const TEXT_SPACING: CSSProperties = {
  lineHeight: 1.5,
  letterSpacing: "0.12em",
  wordSpacing: "0.16em"
};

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

  .missing {
    margin: 0 0 ${makeSpace(16)};
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("warning", { opacity: 0.15 })};
    font-size: ${makeRem(13)};
  }

  .variant {
    display: grid;
    grid-template-columns: ${makeRem(200)} minmax(0, 1fr);
    gap: ${makeSpace(16)};
    padding: ${makeSpace(16)} 0;
    border-top: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
  }

  .meta {
    display: grid;
    align-content: start;
    gap: ${makeSpace(8)};
    font-size: ${makeRem(12)};

    strong {
      font-family: ${makeFontFamily("mono")};
      font-size: ${makeRem(14)};
    }
  }

  .mono {
    font-family: ${makeFontFamily("mono")};
  }

  .checks {
    display: grid;
    gap: ${makeSpace(4)};
  }

  .ok {
    color: ${makeColor("success-700")};
  }

  .meh {
    color: ${makeColor("warning")};
  }

  .bad {
    color: ${makeColor("danger")};
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(${makeRem(260)}, 1fr));
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    overflow: hidden;
  }

  .panel {
    display: grid;
    grid-template-rows: 1fr auto;

    & + .panel {
      border-left: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    }
  }

  .specimen {
    padding: ${makeSpace(16)};
    min-width: 0;

    p {
      margin: 0;
      overflow-wrap: break-word;
    }
  }

  .result {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-top: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    background: white;
    font-size: ${makeRem(12)};

    &.failing {
      background: ${makeColor("danger", { opacity: 0.08 })};
    }
  }

  .ratio {
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("bold")};
  }

  .families {
    display: grid;
    gap: ${makeSpace(16)};
  }

  .family {
    padding: ${makeSpace(16)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
  }

  .family-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(12)};
    font-size: ${makeRem(12)};

    strong {
      font-family: ${makeFontFamily("mono")};
      font-size: ${makeRem(14)};
    }
  }

  .weight {
    display: grid;
    grid-template-columns: ${makeRem(120)} minmax(0, 1fr);
    align-items: baseline;
    gap: ${makeSpace(12)};
    font-size: ${makeRem(12)};

    span:last-child {
      font-size: ${makeRem(24)};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;

type Colors = { mode: ColorMode; style: CSSProperties; fg?: string; bg?: string; label: string };

/** The color pairs a specimen is shown in: a semantic pair in each of `modes`, or black on white. */
function colorsFor(choice: string, roles: SemanticRole[], modes: ColorMode[]): Colors[] {
  const role = roles.find((r) => r.name === choice);
  const on = role?.on ? roles.find((r) => r.name === role.on) : undefined;
  if (!role || !on) {
    return [
      {
        mode: "light",
        style: { color: "#000", background: "#fff" },
        fg: "#000000",
        bg: "#ffffff",
        label: "black on white"
      }
    ];
  }
  return modes.map((mode) => ({
    mode,
    style: { colorScheme: mode, color: `var(${role.cssVar})`, background: `var(${on.cssVar})` },
    fg: role[mode].value,
    bg: on[mode].value,
    label: `${modes.length > 1 ? `${mode}: ` : ""}${role[mode].token} on ${on[mode].token}`
  }));
}

function sampleText(v: TextStyle) {
  return v.size >= 24
    ? ["Sphinx of black quartz, judge my vow"]
    : [
        "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs, and see how the lines sit together when the text wraps.",
        "A second paragraph, to show the space between them."
      ];
}

function TextRow({
  name,
  variant,
  fontName,
  colors,
  prefix,
  spacing
}: {
  name: string;
  variant: TextStyle;
  fontName: string | undefined;
  colors: Colors[];
  prefix: string;
  spacing: boolean;
}) {
  const grade = gradeText(variant);
  const vars = textVars(prefix, name);
  const weight = FONT_WEIGHTS[variant.weight] ?? 400;
  const textStyle: CSSProperties = {
    font: `var(${vars.font})`,
    letterSpacing: `var(${vars.letterSpacing})`,
    ...(spacing ? TEXT_SPACING : {})
  };
  const paragraphGap = spacing ? "2em" : "0.75em";

  return (
    <PreviewItem id={`text.${name}`} className="variant">
      <div className="meta">
        <strong>
          <ItemLink id={`text.${name}`}>{name}</ItemLink>
        </strong>
        <span>
          {fontName ?? variant.font} · {variant.weight} {weight}
        </span>
        <span className="mono">
          {variant.size}px / {variant.lineHeight} · {letterSpacingEm(variant.letterSpacing ?? 0)}em
        </span>
        <span className="checks">
          <span className={grade.size === "ok" ? "ok" : grade.size === "small" ? "meh" : "bad"}>
            {grade.size === "ok"
              ? grade.large
                ? "Large text"
                : "Body size (16px+)"
              : grade.size === "small"
                ? "Small: fine for captions, not body text"
                : "Under 12px: hard for many people to read"}
          </span>
          <span
            className={
              grade.lineHeight.pass
                ? "ok"
                : grade.lineHeight.target === BODY_LINE_HEIGHT
                  ? "meh"
                  : "bad"
            }
          >
            Line height {variant.lineHeight}
            {grade.lineHeight.pass
              ? ""
              : grade.lineHeight.target === BODY_LINE_HEIGHT
                ? `, under ${BODY_LINE_HEIGHT} for body text (WCAG 1.4.8)`
                : ", under 1: lines collide"}
          </span>
          {grade.tightTracking && (
            <span className="meh">Negative letter spacing at a small size</span>
          )}
        </span>
      </div>
      <div className="panels">
        {colors.map((c) => {
          const contrast =
            c.fg && c.bg ? gradeContrast(c.fg, c.bg, { px: variant.size, weight }) : null;
          return (
            <div key={c.mode + c.label} className="panel">
              <div className="specimen" style={c.style}>
                {sampleText(variant).map((text, i) => (
                  <p key={i} style={{ ...textStyle, marginTop: i ? paragraphGap : 0 }}>
                    {text}
                  </p>
                ))}
              </div>
              <div className={classes("result", { failing: contrast ? !contrast.aa : false })}>
                {contrast && <span className="ratio">{contrast.ratio}:1</span>}
                {contrast && <ContrastGrades grade={contrast} />}
                <span className="mono">{c.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </PreviewItem>
  );
}

export function TypographyPreview() {
  const { css: rootCss, draft, theme, previewModes } = useStudio();
  const prefix = draft.prefix ?? "";
  const { font, text } = typographyOf(draft, theme);
  const roles = semanticRoles(rootCss, draft, theme);
  const pairs = roles.filter((r) => r.on && roles.some((o) => o.name === r.on));

  const [choice, setChoice] = useState<string | undefined>(undefined);
  const [spacing, setSpacing] = useState(false);
  // Default to the role named "text" if it's checked against something, else the first pair.
  const selected =
    choice ?? (pairs.find((r) => r.name === "text") ?? pairs[0])?.name ?? BLACK_ON_WHITE;
  const colors = colorsFor(selected, roles, previewModes);

  // Only the browser can tell which fonts it has; measured after mount and as they load.
  const familyNames = Object.values(font).map((f) => f.name);
  const available = useFontAvailability(familyNames);
  const missing = [...new Set(familyNames)].filter((n) => available(n) === false);

  const variants = Object.entries(text);
  if (!rootCss) return <p>Building…</p>;
  if (variants.length === 0 && Object.keys(font).length === 0) {
    return <p>Add a font and a text style to see them here.</p>;
  }

  const grades = variants.map(([, v]) => gradeText(v));
  const tight = grades.filter((g) => !g.lineHeight.pass).length;
  const small = grades.filter((g) => g.size !== "ok").length;

  return (
    <div className={classes(previewPageStyles, styles)}>
      <PreviewToolbar>
        <label>
          Colors
          <select value={selected} onChange={(e) => setChoice(e.target.value)}>
            {pairs.map((r) => (
              <option key={r.name} value={r.name}>
                {r.name} on {r.on}
              </option>
            ))}
            <option value={BLACK_ON_WHITE}>black on white</option>
          </select>
        </label>
        <label title="WCAG 1.4.12: line height 1.5, letter spacing 0.12em, word spacing 0.16em, paragraph spacing 2em">
          <input type="checkbox" checked={spacing} onChange={(e) => setSpacing(e.target.checked)} />
          Text spacing test (WCAG 1.4.12)
        </label>
        {pairs.length > 0 && <CompareModesField />}
      </PreviewToolbar>

      <p className="summary">
        {variants.length} text styles: {small === 0 ? "all readable sizes" : `${small} small`},{" "}
        {tight === 0 ? "line heights all fine" : `${tight} with tight line height`}.
        {pairs.length === 0 &&
          " No semantic role says it's drawn on another, so specimens are black on white; set On in Semantic to check your own text colors."}
      </p>

      {missing.length > 0 && (
        <p className="missing">
          This browser doesn&apos;t have {missing.map((n) => `“${n}”`).join(", ")}, so those
          specimens use the fallback font. Install it, or load it in your app, to see it here.
        </p>
      )}

      {spacing && (
        <p className="hint">
          Showing the spacing users may set (line height 1.5, letter spacing 0.12em, word spacing
          0.16em, paragraph spacing 2em). Your components must not clip or overlap text like this.
        </p>
      )}

      <h2>
        Text styles{" "}
        <InfoTip label="Text styles">
          Each style with <code>makeText</code>, in the colors picked above. Contrast targets depend
          on the style&apos;s own size and weight.
        </InfoTip>
      </h2>
      {variants.map(([name, v]) => (
        <TextRow
          key={name}
          name={name}
          variant={v}
          fontName={font[v.font]?.name}
          colors={colors}
          prefix={prefix}
          spacing={spacing}
        />
      ))}

      <h2>
        Fonts <InfoTip label="Fonts">Each font in every weight it&apos;s loaded in.</InfoTip>
      </h2>
      <div className="families">
        {Object.entries(font).map(([key, family]) => (
          <PreviewItem key={key} id={`font.${key}`} className="family">
            <div className="family-head">
              <strong>
                <ItemLink id={`font.${key}`}>{key}</ItemLink>
              </strong>
              <span>“{family.name}”</span>
              {available(family.name) === false && (
                <span className="bad">not in this browser; showing the fallback</span>
              )}
            </div>
            {(family.weights ?? []).map((w) => (
              <div key={w} className="weight">
                <span className="mono">
                  {w} {FONT_WEIGHTS[w]}
                </span>
                <span
                  style={{
                    fontFamily: `var(${cssVarName(prefix, "fontFamily", key)})`,
                    fontWeight: FONT_WEIGHTS[w]
                  }}
                >
                  Aa Bb Cc Gg Qq 0123456789
                </span>
              </div>
            ))}
          </PreviewItem>
        ))}
      </div>
    </div>
  );
}
