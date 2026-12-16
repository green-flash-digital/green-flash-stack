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
import { TOKEN_NAME } from "./token-name";
import { useEditTarget } from "./useEditTarget";

export { TOKEN_NAME };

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

  /* A section that's read-only under a theme: disabled as a whole */
  fieldset.plain {
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }

  /* FieldOverride: beside a field's label under a theme or dark mode */
  .inherited,
  .override {
    display: block;
    font-size: ${makeRem(11)};
    font-weight: normal;
  }

  .inherited {
    opacity: 0.6;
  }

  .override {
    padding: 0;
    border: 0;
    background: none;
    color: ${makeColor("primary-700")};
    text-decoration: underline;
    cursor: pointer;
  }
`;

/**
 * Where this section's edits go, under a theme or dark mode (see
 * edit-target.ts). `colors`: the section is palette colors, the one place
 * dark mode has its own values.
 */
export function EditingNote({ colors = false }: { colors?: boolean }) {
  const { theme, mode } = useStudio();
  if (theme === "default" && mode === "light") return null;
  const themed = theme !== "default";
  const where = themed ? `the “${theme}” theme` : "the default values";
  let text: string;
  if (mode === "dark" && colors) {
    text = themed
      ? `Edits go to the “${theme}” theme's dark colors. A color it doesn't set comes from its light colors, then the default's.`
      : "Edits go to the dark colors. A color you don't set here uses its light value.";
  } else if (mode === "dark") {
    text = `Dark mode only changes colors, so edits here go to ${where} and apply in both modes.`;
  } else {
    text = `Edits go to the “${theme}” theme. A value it doesn't set comes from the default.`;
  }
  return (
    <p className="note">
      {text}{" "}
      {(themed || (mode === "dark" && colors)) &&
        "Reset drops a value set here, so it inherits again."}{" "}
      {themed &&
        "Adding, renaming and removing happen in the default: every theme makes the same tokens."}
    </p>
  );
}

const show = (value: unknown) =>
  value === undefined ? "nothing" : typeof value === "object" ? "its value" : String(value);

/**
 * Beside a field's label, under a theme or dark mode: "from default" while
 * the field inherits, or Reset once it's set here. Nothing at the top level.
 */
export function FieldOverride({ path }: { path: string }) {
  const edit = useEditTarget();
  const field = edit.field(path);
  if (field.base) return null;
  const from = field.from ?? "default";
  if (field.overridden) {
    return (
      <button
        type="button"
        className="override"
        title={`Set here. Reset to inherit ${show(field.inherited)} from ${from}.`}
        onClick={() => edit.reset(path)}
      >
        Reset
      </button>
    );
  }
  return (
    <span className="inherited" title={`Not set here: this is ${from}'s value.`}>
      from {from}
    </span>
  );
}

/** A name field that commits on blur or Enter, so half-typed or taken names never reach the draft. */
export function NameInput({
  name,
  taken,
  label,
  onRename,
  disabled
}: {
  name: string;
  taken: string[];
  label: string;
  onRename: (to: string) => void;
  /** Why it can't be renamed here, shown as its title (e.g. under a theme). */
  disabled?: string;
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
        readOnly={Boolean(disabled)}
        title={disabled}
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
