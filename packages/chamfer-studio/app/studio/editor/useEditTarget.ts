/**
 * The forms' way to read and write tokens.json: the top bar's theme and mode
 * pick where edits go (see edit-target.ts). Paths are tokens.json paths
 * without a theme prefix ("radius.md", "color.palette.primary.hue").
 */
import { useMemo } from "react";

import { useStudio } from "../studio.context";
import {
  canChangeStructure,
  fieldState,
  isReadOnly,
  resetField,
  setField,
  type EditTarget,
  type FieldState
} from "./edit-target";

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
