import { useState } from "react";

/**
 * The top bar's theme picker: switch theme, make a new one, rename or delete
 * the one picked. New and Rename open a name field in place; Delete asks first.
 */
import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { addTheme, deleteTheme, overrideCount, renameTheme, themeNameError } from "./editor/themes";
import { useStudio } from "./studio.context";

type Json = Record<string, unknown>;

/** The "New theme…" option; underscores can't be in a theme name. */
const NEW = "__new__";

const styles = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};

  input {
    font: inherit;
    width: 12em;
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.3 })};
    border-radius: ${makeRem(6)};
  }

  input[aria-invalid="true"] {
    border-color: ${makeColor("danger")};
  }

  .error {
    color: ${makeColor("danger")};
  }
`;

type Editing = { kind: "new" } | { kind: "rename" } | { kind: "delete" } | undefined;

export function ThemeSwitch() {
  const { draft, update, themes, theme, setTheme } = useStudio();
  const [editing, setEditing] = useState<Editing>();
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  const close = () => {
    setEditing(undefined);
    setName("");
    setTouched(false);
  };

  if (editing?.kind === "new" || editing?.kind === "rename") {
    const renaming = editing.kind === "rename";
    const error = themeNameError(draft as Json, name, renaming ? theme : undefined);
    const submit = () => {
      setTouched(true);
      if (error) return;
      if (renaming) update((d) => renameTheme(d as Json, theme, name));
      else update((d) => addTheme(d as Json, name));
      setTheme(name);
      close();
    };
    return (
      <form
        className={styles}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label>
          {renaming ? `Rename “${theme}” to` : "New theme"}
          <input
            autoFocus
            value={name}
            placeholder="high-contrast"
            aria-invalid={touched && !!error}
            aria-describedby="theme-name-error"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && close()}
          />
        </label>
        {touched && error && (
          <span id="theme-name-error" className="error" role="alert">
            {error}
          </span>
        )}
        <ButtonRegular type="submit" dxVariant="contained" dxSize="dense">
          {renaming ? "Rename" : "Create"}
        </ButtonRegular>
        <ButtonRegular type="button" dxVariant="text" dxSize="dense" onClick={close}>
          Cancel
        </ButtonRegular>
      </form>
    );
  }

  if (editing?.kind === "delete") {
    const count = overrideCount(draft as Json, theme);
    return (
      <div className={styles} role="alertdialog" aria-label={`Delete the “${theme}” theme`}>
        <span>
          Delete “{theme}”?{" "}
          {count === 0
            ? "It doesn't set anything yet."
            : `The ${count} value${count === 1 ? "" : "s"} it sets go with it.`}
        </span>
        <ButtonRegular
          type="button"
          dxVariant="contained"
          dxSize="dense"
          autoFocus
          onClick={() => {
            update((d) => deleteTheme(d as Json, theme));
            setTheme("default");
            close();
          }}
        >
          Delete
        </ButtonRegular>
        <ButtonRegular type="button" dxVariant="text" dxSize="dense" onClick={close}>
          Cancel
        </ButtonRegular>
      </div>
    );
  }

  return (
    <div className={styles}>
      <label>
        Theme
        <select
          value={theme}
          onChange={(e) => {
            if (e.target.value === NEW) setEditing({ kind: "new" });
            else setTheme(e.target.value);
          }}
        >
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
          <option value={NEW}>New theme…</option>
        </select>
      </label>
      {theme !== "default" && (
        <>
          <ButtonRegular
            type="button"
            dxVariant="text"
            dxSize="dense"
            onClick={() => {
              setName(theme);
              setEditing({ kind: "rename" });
            }}
          >
            Rename
          </ButtonRegular>
          <ButtonRegular
            type="button"
            dxVariant="text"
            dxSize="dense"
            onClick={() => setEditing({ kind: "delete" })}
          >
            Delete
          </ButtonRegular>
        </>
      )}
    </div>
  );
}
