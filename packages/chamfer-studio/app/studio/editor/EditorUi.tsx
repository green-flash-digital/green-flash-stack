/**
 * Pieces every section editor shares: the layout (sections, fields, cards),
 * the note shown while previewing a theme or dark mode, and a name field that
 * only commits valid names.
 */
import { useEffect, useState } from "react";

import { makeColor, makeFontWeight, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { InputText } from "~/components/InputText";

import { useStudio } from "../studio.context";

/** What tokens.json accepts as a name. */
export const TOKEN_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const editorStyles = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  /* Sections are far apart; things inside one stay close. */
  gap: ${makeSpace(40)};
  font-size: ${makeRem(14)};
  min-width: 0;

  .field > * {
    min-width: 0;
  }

  h2 {
    margin: 0 0 ${makeSpace(12)};
    font-size: ${makeRem(16)};
    font-weight: ${makeFontWeight("bold")};
    line-height: 1.4;
  }

  .note {
    margin: 0;
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("warning", { opacity: 0.12 })};
    font-size: ${makeRem(13)};
  }

  .field {
    display: grid;
    grid-template-columns: ${makeRem(80)} minmax(0, 1fr);
    align-items: center;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(12)};
  }

  .field-label {
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(13)};
  }

  .hint {
    margin: 0;
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  /* A heading's hint belongs to the heading; the fields start after it. */
  h2:has(+ .hint) {
    margin-bottom: ${makeSpace(4)};
  }

  h2 + .hint {
    margin-bottom: ${makeSpace(12)};
  }

  .card {
    padding: ${makeSpace(16)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    margin-bottom: ${makeSpace(8)};
  }

  .card-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(16)};
  }

  .error {
    color: ${makeColor("danger")};
    font-size: ${makeRem(12)};
    margin: ${makeSpace(4)} 0 0;
  }
`;

/** Shown while the top bar previews a theme or dark mode: edits still go to the default, light values. */
export function PreviewingNote() {
  const { theme, mode } = useStudio();
  if (theme === "default" && mode === "light") return null;
  return (
    <p className="note">
      You&apos;re previewing {theme !== "default" ? `the “${theme}” theme` : "dark mode"}. Edits
      here change the default, light values; the preview shows them through the{" "}
      {theme !== "default" ? "theme's" : "dark"} overrides.
    </p>
  );
}

/** A name field that commits on blur or Enter, so half-typed or taken names never reach the draft. */
export function NameInput({
  name,
  taken,
  label,
  onRename
}: {
  name: string;
  taken: string[];
  label: string;
  onRename: (to: string) => void;
}) {
  const [value, setValue] = useState(name);
  useEffect(() => setValue(name), [name]);

  const error =
    value === name
      ? undefined
      : !TOKEN_NAME.test(value)
        ? "Lowercase letters, numbers and single dashes"
        : taken.includes(value)
          ? `"${value}" is taken`
          : undefined;

  function commit() {
    if (value === name) return;
    if (error) return setValue(name);
    onRename(value);
  }

  return (
    <div>
      <InputText
        dxSize="dense"
        value={value}
        aria-label={label}
        aria-invalid={Boolean(error)}
        onChange={(e) => setValue(e.target.value.trim())}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") setValue(name);
        }}
      />
      {error && <p className="error">{error}</p>}
    </div>
  );
}

/**
 * A number field that only commits valid numbers: above `min` (exclusive by
 * default, so 0 is refused for sizes), whole if `integer`. Half-typed input
 * stays local; leaving the field shows the committed value again.
 */
export function NumberInput({
  value,
  onChange,
  label,
  integer = false,
  min = 0,
  allowMin = false,
  step = "any",
  invalid = false
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  integer?: boolean;
  min?: number;
  /** Accept `min` itself (letter spacing may be 0 or negative). */
  allowMin?: boolean;
  step?: number | "any";
  invalid?: boolean;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <InputText
      dxSize="dense"
      dxType="number"
      step={integer ? 1 : step}
      value={text}
      aria-label={label}
      aria-invalid={invalid}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        const aboveMin = allowMin ? n >= min : n > min;
        if (
          e.target.value.trim() !== "" &&
          Number.isFinite(n) &&
          aboveMin &&
          (!integer || Number.isInteger(n))
        ) {
          onChange(n);
        }
      }}
      onBlur={() => setText(String(value))}
    />
  );
}
