/**
 * The color grid: every palette color and its variants, as the build makes
 * them in the selected theme and mode, each graded for contrast against a
 * background you pick, at a text size and weight you pick (WCAG 2.2).
 */
import { useState } from "react";

import { classes } from "@green-flash/ts-utils/isomorphic";
import { bestTextColor, gradeContrast, type ContrastGrade } from "@keylinejs/core/studio";
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@keylinejs/studio-tokens";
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
  /* No name column: each color's name is on its own base swatch. */
  .row {
    margin-bottom: ${makeSpace(24)};
  }

  /* One box per color: the base across the top, the variants edge to edge below it. */
  .group {
    border-radius: ${makeRem(8)};
    overflow: hidden;
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    background: white;
    color: ${makeColor("neutral-dark")};
  }

  .variants {
    display: grid;
  }
`;

const cellStyles = css`
  min-width: 0;
  font-size: ${makeRem(11)};

  .chip {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: ${makeSpace(4)};
    min-height: ${makeRem(64)};
    padding: ${makeSpace(8)};
  }

  .token {
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("bold")};
    overflow-wrap: anywhere;
  }

  .on-chip {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    column-gap: ${makeSpace(4)};
    opacity: 0.9;
  }

  .ratio {
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(12)};
  }

  .sample {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    column-gap: ${makeSpace(4)};
    padding: ${makeSpace(8)};
    line-height: 1;
  }

  .grades {
    flex-wrap: wrap;
    padding: 0 ${makeSpace(8)} ${makeSpace(8)};
  }

  /* The base: the color on the left, its check against the background inset on the right. */
  &.base .chip {
    flex-direction: row;
    align-items: stretch;
    min-height: ${makeRem(88)};
  }

  &.base .chip-text {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
  }

  &.base .on-chip {
    justify-content: flex-start;
    gap: ${makeSpace(8)};
  }

  &.base .check {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: ${makeRem(160)};
    border-radius: ${makeRem(6)};
    overflow: hidden;
    color: ${makeColor("neutral-dark")};
  }

  &.base .grades {
    padding-top: 0;
  }

  /* Variants: lines only between the white parts, never between the colors. */
  &.variant .below {
    background: white;
  }

  &.variant + &.variant .below {
    border-left: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
  }

  &.unreadable .below,
  &.unreadable .check {
    box-shadow: inset 0 ${makeRem(3)} 0 ${makeColor("danger")};
  }
`;

function Check({
  swatch,
  background,
  text,
  grade
}: {
  swatch: Swatch;
  background: string;
  text: TextSample;
  grade: ContrastGrade | null;
}) {
  if (!grade) return <div className="sample">Not a color</div>;
  return (
    <>
      <div className="sample" style={{ background }}>
        <span
          style={{
            color: `var(${swatch.cssVar})`,
            fontSize: text.px,
            fontWeight: text.weight
          }}
        >
          Aa
        </span>
        <span className="ratio" style={{ color: bestTextColor(background)?.color }}>
          {grade.ratio}:1
        </span>
      </div>
      <ContrastGrades grade={grade} className="grades" />
    </>
  );
}

function Cell({
  swatch,
  background,
  text,
  base,
  linkTo
}: {
  swatch: Swatch;
  background: string;
  text: TextSample;
  base: boolean;
  /** Make the name a link that selects this item: the keyboard path to it. */
  linkTo?: string;
}) {
  const grade: ContrastGrade | null = gradeContrast(swatch.value, background, text);
  const onChip = bestTextColor(swatch.value);
  const label = (
    <>
      <span className="token">
        {linkTo ? (
          <ItemLink id={linkTo}>{swatch.variant || swatch.token}</ItemLink>
        ) : (
          swatch.variant || swatch.token
        )}
      </span>
      {onChip && (
        <span
          className="on-chip"
          title={`Best text on this color: ${onChip.color}, ${onChip.ratio}:1`}
        >
          <span>{onChip.color === "white" ? "white text" : "black text"}</span>
          <span>{onChip.ratio}</span>
        </span>
      )}
    </>
  );
  const check = <Check swatch={swatch} background={background} text={text} grade={grade} />;
  return (
    <div
      className={classes(cellStyles, base ? "base" : "variant", {
        unreadable: grade ? !grade.nonText : false
      })}
      title={`${swatch.token}: ${swatch.value}`}
    >
      <div className="chip" style={{ background: `var(${swatch.cssVar})`, color: onChip?.color }}>
        {base ? (
          <>
            <div className="chip-text">{label}</div>
            <div className="check" style={{ background }}>
              {check}
            </div>
          </>
        ) : (
          label
        )}
      </div>
      {!base && <div className="below">{check}</div>}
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
        On {backgroundToken ? backgroundToken.token : customBackground}, {count((g) => g.aa)} of{" "}
        {all.length} colors pass AA as {large ? "large " : ""}text at {text.px}px
        {text.weight >= 700 ? " bold" : ""}, {count((g) => g.aaa)} pass AAA, and{" "}
        {count((g) => g.nonText)} are visible enough for borders and icons (3:1).
      </p>
      {palette.map((color) => (
        <PreviewItem key={color.name} id={`color.palette.${color.name}`} className="row">
          <div className="group">
            {color.base && (
              <Cell
                swatch={color.base}
                background={background}
                text={text}
                base
                linkTo={`color.palette.${color.name}`}
              />
            )}
            {color.variants.length > 0 && (
              <div
                className="variants"
                style={{
                  gridTemplateColumns: `repeat(${color.variants.length}, minmax(0, 1fr))`
                }}
              >
                {color.variants.map((swatch, i) => (
                  <Cell
                    key={swatch.token}
                    swatch={swatch}
                    background={background}
                    text={text}
                    base={false}
                    // a color with no base swatch links from its first variant
                    linkTo={!color.base && i === 0 ? `color.palette.${color.name}` : undefined}
                  />
                ))}
              </div>
            )}
          </div>
        </PreviewItem>
      ))}
    </div>
  );
}
