/**
 * The color grid: every palette color and its variants, as the build makes
 * them in the selected theme and mode, each graded for contrast against a
 * background you pick, at a text size and weight you pick (WCAG 2.2).
 */
import { useState } from "react";

import { bestTextColor, gradeContrast, toHex, type ContrastGrade } from "@chamfer-css/core/color";
import { makeFontFamily, makeFontWeight, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import {
  previewPageStyles,
  PreviewToolbar,
  TextSampleFields,
  useTextSample,
  type TextSample
} from "../contrast/ContrastUi";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { useStudio } from "../studio.context";
import { colorTokens, paletteColors, type Swatch } from "./palette";

const CUSTOM = "__custom";

/** The background to check against: a palette color named like a page background, else white. */
function defaultBackground(tokens: Swatch[]): string {
  for (const name of ["background", "surface", "neutral-50"]) {
    if (tokens.some((t) => t.token === name)) return name;
  }
  return CUSTOM;
}

const styles = css`
  .row {
    margin-bottom: ${makeSpace(24)};
  }

  .row-name {
    margin-bottom: ${makeSpace(8)};
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("bold")};
    overflow-wrap: anywhere;
  }

  /* One line of tiles per color, sharing the width (columns set per row). */
  .cells {
    display: grid;
    gap: ${makeSpace(12)} ${makeSpace(8)};
  }
`;

const cellStyles = css`
  display: grid;
  min-width: 0;
  font-size: ${makeRem(11)};
  line-height: 1.35;

  /* A plain block of the color; the text to put on it shows on hover. */
  .chip {
    height: ${makeRem(40)};
    display: grid;
    place-items: center;
    border-radius: ${makeRem(6)};
    /* A hairline, so a swatch the same as the background still has an edge. */
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
  }

  .on-chip {
    font-size: ${makeRem(14)};
    font-weight: ${makeFontWeight("bold")};
    opacity: 0;
    transition: opacity 0.15s ease-in-out;
  }

  .chip:hover .on-chip {
    opacity: 1;
  }

  .step {
    margin-top: ${makeRem(6)};
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(12)};
  }

  .hex,
  .level {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(10)};
    opacity: 0.65;
  }

  .level {
    opacity: 1;
    white-space: nowrap;
  }

  .failing {
    opacity: 0.45;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const swatchCount = (color: { base?: Swatch | null; variants: Swatch[] }) =>
  (color.base ? 1 : 0) + color.variants.length;

/** The best level a color reaches as text on the background: AAA, AA, UI (3:1) or none. */
function bestLevel(grade: ContrastGrade): string {
  if (grade.aaa) return "AAA";
  if (grade.aa) return "AA";
  if (grade.nonText) return "UI";
  return "fail";
}

/** "AA: pass, AAA: fail, UI: pass": the full grade, for the tooltip and screen readers. */
function describe(grade: ContrastGrade, background: string): string {
  const text = grade.large ? "large text" : "text";
  const mark = (pass: boolean) => (pass ? "pass" : "fail");
  return `${grade.ratio}:1 as ${text} on ${background}. AA ${mark(grade.aa)} (${grade.aaTarget}:1), AAA ${mark(grade.aaa)} (${grade.aaaTarget}:1), borders and icons ${mark(grade.nonText)} (3:1).`;
}

function Cell({
  swatch,
  background,
  backgroundName,
  text
}: {
  swatch: Swatch;
  background: string;
  backgroundName: string;
  text: TextSample;
}) {
  const grade: ContrastGrade | null = gradeContrast(swatch.value, background, text);
  const onChip = bestTextColor(swatch.value);
  const hex = toHex(swatch.value);
  return (
    <div className={cellStyles} title={grade ? describe(grade, backgroundName) : "Not a color"}>
      <div className="chip" style={{ background: `var(${swatch.cssVar})`, color: onChip?.color }}>
        {onChip && (
          <span
            className="on-chip"
            title={`${onChip.color === "white" ? "White" : "Black"} text on this color: ${onChip.ratio}:1`}
          >
            Aa
          </span>
        )}
      </div>
      <span className="step">{swatch.variant || "base"}</span>
      <span className="hex">{(hex ?? swatch.value).toLowerCase()}</span>
      {grade ? (
        <span className={classes("level", { failing: !grade.nonText })}>
          {bestLevel(grade)} {grade.ratio}
          <span className="sr-only">{describe(grade, backgroundName)}</span>
        </span>
      ) : (
        <span className="level failing">not a color</span>
      )}
    </div>
  );
}

export function ColorPreview() {
  const { css: rootCss, draft, theme, mode } = useStudio();
  const tokens = colorTokens(rootCss, draft.prefix ?? "", theme, mode);
  const palette = paletteColors(draft, tokens);

  const [backgroundChoice, setBackgroundChoice] = useState<string | undefined>(undefined);
  const [customBackground, setCustomBackground] = useState("#ffffff");
  const [text, setText] = useTextSample();

  const choice = backgroundChoice ?? defaultBackground(tokens);
  const backgroundToken = tokens.find((t) => t.token === choice);
  const background = backgroundToken?.value ?? customBackground;
  const backgroundName = backgroundToken ? backgroundToken.token : customBackground;

  const all = palette.flatMap((color) => [...(color.base ? [color.base] : []), ...color.variants]);
  const grades = all.map((swatch) => gradeContrast(swatch.value, background, text));
  const count = (pass: (g: ContrastGrade) => boolean) => grades.filter((g) => g && pass(g)).length;
  const large = grades[0]?.large ?? false;

  if (palette.length === 0) return <p>Add a color to see it here.</p>;
  if (tokens.length === 0) return <p>Building…</p>;
  return (
    <div
      className={classes(previewPageStyles, styles)}
      style={{ background, color: bestTextColor(background)?.color }}
    >
      <PreviewToolbar>
        <label>
          Background
          <select value={choice} onChange={(e) => setBackgroundChoice(e.target.value)}>
            {tokens.map((t) => (
              <option key={t.token} value={t.token}>
                {t.token}
              </option>
            ))}
            <option value={CUSTOM}>Custom…</option>
          </select>
          {choice === CUSTOM && (
            <input
              type="color"
              value={customBackground}
              onChange={(e) => setCustomBackground(e.target.value)}
              aria-label="Custom background"
            />
          )}
        </label>
        <TextSampleFields text={text} onChange={setText} />
      </PreviewToolbar>
      <p className="summary">
        On {backgroundName}, {count((g) => g.aa)} of {all.length} colors pass AA as{" "}
        {large ? "large " : ""}text at {text.px}px
        {text.weight >= 700 ? " bold" : ""}, {count((g) => g.aaa)} pass AAA, and{" "}
        {count((g) => g.nonText)} are visible enough for borders and icons (3:1). Under each swatch:
        its best grade as text on {backgroundName}. Hover a swatch for the text to put on it.
      </p>
      {palette.map((color) => (
        <PreviewItem key={color.name} id={`color.palette.${color.name}`} className="row">
          <div className="row-name">
            <ItemLink id={`color.palette.${color.name}`}>{color.name}</ItemLink>
          </div>
          <div
            className="cells"
            style={{
              // Up to 14 to a line, each at most 120px; past 14 they wrap rather than shrink.
              gridTemplateColumns: `repeat(${Math.min(swatchCount(color), 14)}, minmax(0, 7.5rem))`
            }}
          >
            {[...(color.base ? [color.base] : []), ...color.variants].map((swatch) => (
              <Cell
                key={swatch.token}
                swatch={swatch}
                background={background}
                backgroundName={backgroundName}
                text={text}
              />
            ))}
          </div>
        </PreviewItem>
      ))}
    </div>
  );
}
