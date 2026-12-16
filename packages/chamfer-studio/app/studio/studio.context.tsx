/**
 * Studio's state is tokens.json itself: the draft you edit, the copy on disk
 * it started from, and the live build of the draft. Sections edit the draft
 * with `update(draft => { draft.base.grid = 8 })` (immer).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import type { ReactNode } from "react";
import { useFetcher } from "react-router";

import type { Diagnostic } from "@chamfer-css/core/client";
import { produce } from "immer";

import { compileDraft, themesOf, type LiveBuild, type TokensDraft } from "./studio.compile";

export type ColorMode = "light" | "dark";

/** What saving returned: the real build's result. */
export type SaveResult = { ok: boolean; diagnostics: Diagnostic[]; error?: string };

type StudioContextValue = {
  draft: TokensDraft;
  update: (recipe: (draft: TokensDraft) => void) => void;
  /** The draft differs from tokens.json on disk. */
  dirty: boolean;
  build: LiveBuild;
  /** The last CSS that built, kept while the draft has errors. */
  css: string;
  themes: string[];
  theme: string;
  setTheme: (theme: string) => void;
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
  /** Previews show light and dark side by side instead of following `mode`. */
  compareModes: boolean;
  setCompareModes: (compare: boolean) => void;
  /** The modes previews draw: both when comparing, else the top bar's. */
  previewModes: ColorMode[];
  save: () => void;
  saving: boolean;
  lastSave: SaveResult | undefined;
  /** tokens.json changed on disk while the draft had unsaved edits. */
  changedOnDisk: boolean;
  /** Replace the draft with what's on disk, dropping unsaved edits. */
  reload: () => void;
  tokensPath: string;
};

const StudioContext = createContext<StudioContextValue | null>(null);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function StudioProvider({
  tokens,
  tokensPath,
  children
}: {
  /** tokens.json as on disk (the loader re-reads it when the file changes). */
  tokens: TokensDraft;
  tokensPath: string;
  children: ReactNode;
}) {
  const [baseline, setBaseline] = useState(tokens);
  const [draft, setDraft] = useState(tokens);
  const [changedOnDisk, setChangedOnDisk] = useState(false);
  const dirty = !same(draft, baseline);

  // The file changed on disk: take it, unless that would drop unsaved edits.
  const latestOnDisk = useRef(tokens);
  useEffect(() => {
    latestOnDisk.current = tokens;
    if (same(tokens, baseline)) return;
    if (same(tokens, draft)) {
      setBaseline(tokens);
      return;
    }
    if (dirty) {
      setChangedOnDisk(true);
      return;
    }
    setBaseline(tokens);
    setDraft(tokens);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the file changes
  }, [tokens]);

  const reload = useCallback(() => {
    setBaseline(latestOnDisk.current);
    setDraft(latestOnDisk.current);
    setChangedOnDisk(false);
  }, []);

  const update = useCallback((recipe: (draft: TokensDraft) => void) => {
    setDraft((current) => produce(current, recipe));
  }, []);

  // The live build, latest draft wins.
  const [build, setBuild] = useState<LiveBuild>({ css: undefined, diagnostics: [], ok: true });
  const [css, setCss] = useState("");
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const result = await compileDraft(draft);
      if (!current) return;
      setBuild(result);
      if (result.css !== undefined) setCss(result.css);
    }, 120);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [draft]);

  const themes = useMemo(() => themesOf(draft), [draft]);
  const [selectedTheme, setTheme] = useState("default");
  const theme = themes.includes(selectedTheme) ? selectedTheme : "default";
  const [mode, setMode] = useState<ColorMode>("light");
  const [compareModes, setCompareModes] = useState(false);
  const previewModes = useMemo<ColorMode[]>(
    () => (compareModes ? ["light", "dark"] : [mode]),
    [compareModes, mode]
  );

  // Save: the server writes tokens.json and runs the real build.
  const fetcher = useFetcher<SaveResult>();
  const saving = fetcher.state !== "idle";
  const pendingSave = useRef<TokensDraft | null>(null);
  const save = useCallback(() => {
    pendingSave.current = draft;
    fetcher.submit(JSON.stringify(draft), {
      method: "post",
      action: "/config",
      encType: "application/json"
    });
  }, [draft, fetcher]);
  useEffect(() => {
    if (fetcher.state !== "idle" || !fetcher.data || !pendingSave.current) return;
    // tokens.json is written even when the build then fails.
    if (!fetcher.data.error) {
      setBaseline(pendingSave.current);
      setChangedOnDisk(false);
    }
    pendingSave.current = null;
  }, [fetcher.state, fetcher.data]);

  const value: StudioContextValue = {
    draft,
    update,
    dirty,
    build,
    css,
    themes,
    theme,
    setTheme,
    mode,
    setMode,
    compareModes,
    setCompareModes,
    previewModes,
    save,
    saving,
    lastSave: fetcher.data,
    changedOnDisk,
    reload,
    tokensPath
  };
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio(): StudioContextValue {
  const value = useContext(StudioContext);
  if (!value) throw new Error("useStudio must be used inside <StudioProvider>");
  return value;
}
