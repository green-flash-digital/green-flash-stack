/**
 * The color grid: every palette color and its variants, as the build makes
 * them in the selected theme and mode, each graded for contrast against a
 * background you pick, at a text size and weight you pick (WCAG 2.2).
 */
import { useState } from "react";

import { bestTextColor, gradeContrast, type ContrastGrade } from "@chamfer-css/core/color";
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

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
  margin: -${makeSpace(32)};
  min-height: calc(100% + ${makeSpace(32)} * 2);
  padding: 0 ${makeSpace(32)} ${makeSpace(32)};
  transition: background 0.15s ease-in-out;

  .controls {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${makeSpace(16)};
    margin: 0 -${makeSpace(32)} ${makeSpace(16)};
    padding: ${makeSpace(12)} ${makeSpace(32)};
    background: white;
    color: ${makeColor("neutral-dark")};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
    font-size: ${makeRem(13)};

    label {
      display: flex;
      align-items: center;
      gap: ${makeSpace(8)};
    }

    select,
    input {
      font: inherit;
      padding: ${makeSpace(4)} ${makeSpace(8)};
      border: 1px solid ${makeColor("neutral", { opacity: 0.25 })};
      border-radius: ${makeRem(6)};
      background: white;
    }

    input[type="number"] {
      width: ${makeRem(64)};
    }

    input[type="color"] {
      padding: 0;
      width: ${makeRem(32)};
      height: ${makeRem(28)};
    }

    .thresholds {
      margin-left: auto;
      opacity: 0.7;
    }
  }

  .summary {
    margin: 0 0 ${makeSpace(24)};
    font-size: ${makeRem(14)};
  }

  .row {
    display: grid;
    grid-template-columns: ${makeRem(120)} 1fr;
    gap: ${makeSpace(16)};
    align-items: start;
    margin-bottom: ${makeSpace(24)};
  }

  .row-name {
    padding-top: ${makeSpace(8)};
    font-family: ${makeFontFamily("consolas")};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("consolas-bold")};
    overflow-wrap: anywhere;
  }

  .cells {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(104)}, 1fr));
    gap: ${makeSpace(8)};
  }
`;

const cellStyles = css`
  border-radius: ${makeRem(8)};
  overflow: hidden;
  border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
  background: white;
  color: ${makeColor("neutral-dark")};
  font-size: ${makeRem(11)};

  .chip {
    position: relative;
    height: ${makeRem(64)};
    padding: ${makeSpace(8)};
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .token {
    font-family: ${makeFontFamily("consolas")};
    font-weight: ${makeFontWeight("consolas-bold")};
  }

  .on-chip {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    opacity: 0.9;
  }

  .sample {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${makeSpace(4)};
    padding: ${makeSpace(8)};
    line-height: 1;
  }

  .ratio {
    font-family: ${makeFontFamily("consolas")};
    font-weight: ${makeFontWeight("consolas-bold")};
    font-size: ${makeRem(12)};
  }

  .grades {
    display: flex;
    gap: ${makeRem(2)};
    padding: 0 ${makeSpace(8)} ${makeSpace(8)};
  }

  .grade {
    padding: ${makeRem(1)} ${makeRem(5)};
    border-radius: ${makeRem(4)};
    font-weight: ${makeFontWeight("mulish-bold")};
    font-size: ${makeRem(10)};
  }

  .pass {
    background: ${makeColor("success-100")};
    color: ${makeColor("success-900")};
  }

  .fail {
    background: ${makeColor("danger", { opacity: 0.15 })};
    color: ${makeColor("danger")};
    text-decoration: line-through;
  }

  &.base {
    grid-column: span 2;
  }

  &.unreadable {
    outline: ${makeRem(2)} solid ${makeColor("danger")};
    outline-offset: -${makeRem(2)};
  }
`;

function Grade({ label, pass, title }: { label: string; pass: boolean; title: string }) {
  return (
    <span className={classes("grade", pass ? "pass" : "fail")} title={title}>
      {label}
    </span>
  );
}

function Cell({
  swatch,
  background,
  text,
  base
}: {
  swatch: Swatch;
  background: string;
  text: { px: number; weight: number };
  base: boolean;
}) {
  const grade: ContrastGrade | null = gradeContrast(swatch.value, background, text);
  const onChip = bestTextColor(swatch.value);
  const textLabel = grade?.large ? "large text" : "text";
  return (
    <div
      className={classes(cellStyles, { base, unreadable: grade ? !grade.nonText : false })}
      title={`${swatch.token}: ${swatch.value}`}
    >
      <div className="chip" style={{ background: `var(${swatch.cssVar})`, color: onChip?.color }}>
        <span className="token">{swatch.variant || swatch.token}</span>
        {onChip && (
          <span
            className="on-chip"
            title={`Best text on this color: ${onChip.color}, ${onChip.ratio}:1`}
          >
            <span>{onChip.color === "white" ? "white text" : "black text"}</span>
            <span>{onChip.ratio}</span>
          </span>
        )}
      </div>
      {grade ? (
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
          <div className="grades">
            <Grade
              label="AA"
              pass={grade.aa}
              title={`AA ${textLabel} needs ${grade.aaTarget}:1 (WCAG 1.4.3)`}
            />
            <Grade
              label="AAA"
              pass={grade.aaa}
              title={`AAA ${textLabel} needs ${grade.aaaTarget}:1 (WCAG 1.4.6)`}
            />
            <Grade
              label="UI"
              pass={grade.nonText}
              title="Borders, icons and focus rings need 3:1 (WCAG 1.4.11)"
            />
          </div>
        </>
      ) : (
        <div className="sample">Not a color</div>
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
  const [px, setPx] = useState(16);
  const [weight, setWeight] = useState(400);

  const choice = backgroundChoice ?? defaultBackground(tokens);
  const backgroundToken = tokens.find((t) => t.token === choice);
  const background = backgroundToken?.value ?? customBackground;
  const text = { px, weight };

  const all = palette.flatMap((color) => [...(color.base ? [color.base] : []), ...color.variants]);
  const grades = all.map((swatch) => gradeContrast(swatch.value, background, text));
  const count = (pass: (g: ContrastGrade) => boolean) => grades.filter((g) => g && pass(g)).length;
  const large = grades[0]?.large ?? false;

  if (palette.length === 0) return <p>Add a color to see it here.</p>;
  if (tokens.length === 0) return <p>Building…</p>;
  return (
    <div className={styles} style={{ background, color: bestTextColor(background)?.color }}>
      <div className="controls">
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
        <label>
          Text
          <input
            type="number"
            min={8}
            max={96}
            value={px}
            onChange={(e) => setPx(Number(e.target.value) || 16)}
            aria-label="Text size in px"
          />
          px
          <select value={weight} onChange={(e) => setWeight(Number(e.target.value))}>
            <option value={400}>Regular</option>
            <option value={700}>Bold</option>
          </select>
        </label>
        <span className="thresholds">
          {large ? "Large text" : "Text"}: AA {large ? 3 : 4.5}:1 · AAA {large ? 4.5 : 7}:1 · UI 3:1
        </span>
      </div>
      <p className="summary">
        On {backgroundToken ? backgroundToken.token : customBackground}, {count((g) => g.aa)} of{" "}
        {all.length} colors pass AA as {large ? "large " : ""}text at {px}px
        {weight >= 700 ? " bold" : ""}, {count((g) => g.aaa)} pass AAA, and{" "}
        {count((g) => g.nonText)} are visible enough for borders and icons (3:1).
      </p>
      {palette.map((color) => (
        <div key={color.name} className="row">
          <div className="row-name">{color.name}</div>
          <div className="cells">
            {color.base && <Cell swatch={color.base} background={background} text={text} base />}
            {color.variants.map((swatch) => (
              <Cell
                key={swatch.token}
                swatch={swatch}
                background={background}
                text={text}
                base={false}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
