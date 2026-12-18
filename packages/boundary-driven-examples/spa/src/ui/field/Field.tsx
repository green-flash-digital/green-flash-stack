import { useId, type JSX, type ReactElement, type ReactNode, cloneElement } from "react";

import {
  makeColor,
  makeLightDark,
  makeRadius,
  makeRem,
  makeSemanticColor,
  makeSize,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

const controlCSS = css`
  ${makeText("body")};
  width: 100%;
  min-height: ${makeSize("control")};
  padding: ${makeSpace(8)} ${makeSpace(12)};
  border-radius: ${makeRadius("md")};
  border: 1px solid ${makeSemanticColor("border")};
  background: ${makeSemanticColor("surface")};
  color: ${makeSemanticColor("text")};

  &::placeholder {
    color: ${makeSemanticColor("text-muted")};
  }

  &[aria-invalid="true"] {
    border-color: ${makeLightDark("danger-600", "danger-300")};
  }
`;

const textareaCSS = css`
  resize: vertical;
  min-height: ${makeRem(96)};
`;

const selectCSS = css`
  appearance: none;
  padding-right: ${makeSpace(32)};
  background-image:
    linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position:
    calc(100% - 16px) 50%,
    calc(100% - 11px) 50%;
  background-size: 5px 5px;
  background-repeat: no-repeat;
`;

export function TextInput({ className, ...rest }: JSX.IntrinsicElements["input"]) {
  return <input {...rest} className={classes(controlCSS, className)} />;
}

export function TextArea({ className, ...rest }: JSX.IntrinsicElements["textarea"]) {
  return <textarea {...rest} className={classes(controlCSS, textareaCSS, className)} />;
}

export type SelectOption<V extends string> = { value: V; label: string };

export type SelectProps<V extends string> = Omit<
  JSX.IntrinsicElements["select"],
  "value" | "onChange" | "defaultValue"
> & {
  value: V;
  options: readonly SelectOption<V>[];
  onValueChange: (value: V) => void;
};

export function Select<V extends string>({
  value,
  options,
  onValueChange,
  className,
  ...rest
}: SelectProps<V>) {
  return (
    <select
      {...rest}
      value={value}
      onChange={(e) => onValueChange(e.target.value as V)}
      className={classes(controlCSS, selectCSS, className)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

const fieldCSS = css`
  display: grid;
  gap: ${makeSpace(4)};
`;
const labelCSS = css`
  ${makeText("label")};
  color: ${makeSemanticColor("text")};
`;
const hintCSS = css`
  ${makeText("caption")};
  color: ${makeSemanticColor("text-muted")};

  &[data-error] {
    color: ${makeColor("danger-600")};
  }
`;

/**
 * A label, one control and an optional hint or error, wired together with
 * ids so screen readers announce them.
 */
export function Field({
  label,
  hint,
  error,
  children
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className={fieldCSS}>
      <label htmlFor={id} className={labelCSS}>
        {label}
      </label>
      {cloneElement(children, {
        id,
        "aria-describedby": note ? noteId : undefined,
        "aria-invalid": error ? true : undefined
      })}
      {note && (
        <p id={noteId} className={hintCSS} data-error={error ? "" : undefined}>
          {note}
        </p>
      )}
    </div>
  );
}
