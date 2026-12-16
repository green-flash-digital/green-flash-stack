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
  ContrastGrades,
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
    margin-bottom: ${makeSpace(20)};
  }

  .row-name {
    margin-bottom: ${makeSpace(8)};
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("bold")};
    overflow-wrap: anywhere;
  }

  /* A color's steps edge to edge, one band per color (columns set per row). */
  .cells {
    display: grid;
    gap: ${makeRem(2)};

    > :first-child {
      border-top-left-radius: ${makeRem(8)};
      border-bottom-left-radius: ${makeRem(8)};
    }

    > :last-child {
      border-top-right-radius: ${makeRem(8)};
      border-bottom-right-radius: ${makeRem(8)};
    }
  }
`;

const cellStyles = css`
  display: flex;
  flex-direction: column;
  gap: ${makeRem(4)};
  min-width: 0;
  min-height: ${makeRem(84)};
  padding: ${makeRem(6)};
  /* A hairline, so a swatch the same as the background still has an edge. */
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
  line-height: 1.2;

  .step {
    font-size: ${makeRem(11)};
    font-weight: ${makeFontWeight("bold")};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ratio {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
    font-weight: ${makeFontWeight("bold")};
  }

  /* The chips, small enough to fit; passing ones are opaque so they read on any swatch. */
  .grades {
    margin-top: auto;
    flex-wrap: wrap;
    gap: ${makeRem(2)};

    span {
      padding: 0 ${makeRem(3)};
      font-size: ${makeRem(9)};
      line-height: 1.5;
    }

    /* Passes stand out; fails stay legible but quiet, in the cell's own text color. */
    .fail {
      background: transparent;
      color: inherit;
      opacity: 0.45;
    }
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
    <div
      className={cellStyles}
      style={{ background: `var(${swatch.cssVar})`, color: onChip?.color }}
      title={`${swatch.token} ${(hex ?? swatch.value).toLowerCase()}${
        grade ? `\n${describe(grade, backgroundName)}` : ""
      }${onChip ? `\n${onChip.color} text on it: ${onChip.ratio}:1` : ""}`}
    >
      <span className="step">{swatch.variant || "base"}</span>
      {grade ? (
        <>
          <span className="ratio">{grade.ratio}</span>
          <ContrastGrades grade={grade} className="grades" />
          <span className="sr-only">{describe(grade, backgroundName)}</span>
        </>
      ) : (
        <span className="ratio">?</span>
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
        {count((g) => g.nonText)} are visible enough for borders and icons (3:1). Each swatch shows
        its ratio and grades as text on {backgroundName}, written in the text to put on it.
      </p>
      {palette.map((color) => (
        <PreviewItem key={color.name} id={`color.palette.${color.name}`} className="row">
          <div className="row-name">
            <ItemLink id={`color.palette.${color.name}`}>{color.name}</ItemLink>
          </div>
          <div
            className="cells"
            style={{
              // Up to 14 to a line, each at most 96px; past 14 they wrap rather than shrink.
              gridTemplateColumns: `repeat(${Math.min(swatchCount(color), 14)}, minmax(0, 6rem))`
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
