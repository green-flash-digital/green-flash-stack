/**
 * The forms' way to read and write tokens.json: the top bar's theme and mode
 * pick where edits go (see edit-target.ts). Paths are tokens.json paths
 * without a theme prefix ("radius.md", "color.palette.primary.hue").
 */
import { useMemo } from "react";

import type { Diagnostic } from "@chamfer-css/core/studio";

import { useStudio } from "../studio.context";
import {
  canChangeStructure,
  fieldState,
  isReadOnly,
  resetField,
  setField,
  structureNote,
  type EditTarget,
  type FieldState
} from "./edit-target";
import { problemsForTheme } from "./item-status";

type Json = Record<string, unknown>;

export type EditTargetApi = {
  target: EditTarget;
  /** The value the build uses here, whether it's set here, and what it inherits. */
  field: (path: string) => FieldState;
  /** The effective value, typed by the caller. */
  get: <T>(path: string) => T | undefined;
  set: (path: string, value: unknown) => void;
  /** Drop this theme's (or dark mode's) value so it inherits again. */
  reset: (path: string) => void;
  /** Add, rename and remove: only where edits go to the top-level values. */
  canChangeStructure: (path: string) => boolean;
  readOnly: (path: string) => boolean;
};

export function useEditTarget(): EditTargetApi {
  const { draft, update, theme, mode } = useStudio();
  return useMemo(() => {
    const target: EditTarget = { theme, mode };
    return {
      target,
      field: (path) => fieldState(draft, target, path),
      get: <T>(path: string) => fieldState(draft, target, path).value as T | undefined,
      set: (path, value) => update((d) => setField(d as Json, target, path, value)),
      reset: (path) => update((d) => resetField(d as Json, target, path)),
      canChangeStructure: (path) => canChangeStructure(target, path),
      readOnly: (path) => isReadOnly(target, path)
    };
  }, [draft, update, theme, mode]);
}

export type SectionEdit = {
  edit: EditTargetApi;
  /** Why Add, Rename and Remove are off here (a theme, or dark mode for colors); undefined where they work. */
  why: string | undefined;
  /** Why the whole section is read-only here (it can't be themed); undefined where it can be edited. */
  locked: string | undefined;
  /** The live build's problems for the top bar's theme, at the paths the forms use. */
  problems: Diagnostic[];
  /** " · set here" for a list row whose item the theme (or dark mode) overrides. */
  setHere: (path: string) => string;
};

/** What a section's form needs to follow the top bar, for the section at `path` ("radius"). */
export function useSection(path: string): SectionEdit {
  const edit = useEditTarget();
  const { build, theme } = useStudio();
  return {
    edit,
    why: edit.canChangeStructure(path) ? undefined : structureNote(edit.target),
    locked: edit.readOnly(path)
      ? `This can't change per theme: switch to the default theme to edit it.`
      : undefined,
    problems: problemsForTheme(build.diagnostics, theme),
    setHere: (p) => (edit.field(p).overridden ? " · set here" : "")
  };
}
