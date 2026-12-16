/**
 * Pieces every accessibility preview shares: the sticky toolbar, the text
 * size and weight to grade for, and the AA / AAA / UI badges.
 */
import { useState, type ReactNode } from "react";

import { isLargeText, type ContrastGrade } from "@chamfer-css/core/studio";
import { makeColor, makeFontWeight, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { useStudio } from "../studio.context";

/** The preview's page: fills StudioPreview edge to edge, toolbar stuck to the top. */
export const previewPageStyles = css`
  margin: calc(-1 * ${makeSpace(32)});
  min-height: calc(100% + ${makeSpace(32)} * 2);
  padding: 0 ${makeSpace(32)} ${makeSpace(32)};
  transition: background 0.15s ease-in-out;

  .summary {
    margin: 0 0 ${makeSpace(24)};
    font-size: ${makeRem(14)};
  }
`;

const toolbarStyles = css`
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${makeSpace(16)};
  margin: 0 calc(-1 * ${makeSpace(32)}) ${makeSpace(16)};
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
`;

export function PreviewToolbar({ children }: { children: ReactNode }) {
  return <div className={toolbarStyles}>{children}</div>;
}

/** Toolbar switch: light and dark side by side, or just the top bar's mode. */
export function CompareModesField() {
  const { compareModes, setCompareModes } = useStudio();
  return (
    <label title="Show light and dark next to each other instead of the mode picked in the top bar">
      <input
        type="checkbox"
        checked={compareModes}
        onChange={(e) => setCompareModes(e.target.checked)}
      />
      Light and dark side by side
    </label>
  );
}

export type TextSample = { px: number; weight: number };

export function useTextSample() {
  return useState<TextSample>({ px: 16, weight: 400 });
}

/** Text size and weight; WCAG's targets depend on both. */
export function TextSampleFields({
  text,
  onChange
}: {
  text: TextSample;
  onChange: (text: TextSample) => void;
}) {
  const large = isLargeText(text.px, text.weight);
  return (
    <>
      <label>
        Text
        <input
          type="number"
          min={8}
          max={96}
          value={text.px}
          onChange={(e) => onChange({ ...text, px: Number(e.target.value) || 16 })}
          aria-label="Text size in px"
        />
        px
        <select
          value={text.weight}
          onChange={(e) => onChange({ ...text, weight: Number(e.target.value) })}
          aria-label="Text weight"
        >
          <option value={400}>Regular</option>
          <option value={700}>Bold</option>
        </select>
      </label>
      <span className="thresholds">
        {large ? "Large text" : "Text"}: AA {large ? 3 : 4.5}:1 · AAA {large ? 4.5 : 7}:1 · UI 3:1
      </span>
    </>
  );
}

const gradesStyles = css`
  display: flex;
  gap: ${makeRem(2)};

  span {
    padding: ${makeRem(1)} ${makeRem(5)};
    border-radius: ${makeRem(4)};
    font-weight: ${makeFontWeight("bold")};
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
`;

/** AA, AAA and UI pass/fail, each explaining its target on hover. */
export function ContrastGrades({ grade, className }: { grade: ContrastGrade; className?: string }) {
  const text = grade.large ? "large text" : "text";
  const badges = [
    ["AA", grade.aa, `AA ${text} needs ${grade.aaTarget}:1 (WCAG 1.4.3)`],
    ["AAA", grade.aaa, `AAA ${text} needs ${grade.aaaTarget}:1 (WCAG 1.4.6)`],
    ["UI", grade.nonText, "Borders, icons and focus rings need 3:1 (WCAG 1.4.11)"]
  ] as const;
  return (
    <span className={classes(gradesStyles, className)}>
      {badges.map(([label, pass, title]) => (
        <span key={label} className={pass ? "pass" : "fail"} title={title}>
          {label}
        </span>
      ))}
    </span>
  );
}
