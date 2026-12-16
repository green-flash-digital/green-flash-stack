/** File, theme and mode switchers, the problem count, and Save. */
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { IconMoon2 } from "~/icons/IconMoon2";
import { IconSun03 } from "~/icons/IconSun03";

import { useStudio } from "./studio.context";
import { StudioProblems } from "./StudioProblems";
import { ThemeSwitch } from "./ThemeSwitch";

const styles = css`
  grid-area: top;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: ${makeSpace(16)};
  padding: ${makeSpace(8)} ${makeSpace(16)};
  border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  font-size: ${makeRem(13)};

  /* Only the file path gives way when the bar is short of room. */
  & > *:not(.file),
  label {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .file {
    font-family: ${makeFontFamily("mono")};
    opacity: 0.7;
    margin-right: auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  label {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
  }

  select,
  .mode {
    font: inherit;
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(6)};
    background: white;
    cursor: pointer;
  }

  .mode {
    display: flex;
    align-items: center;
  }

  .editing {
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("primary", { opacity: 0.1 })};
    white-space: nowrap;
  }

  .status {
    opacity: 0.7;
  }

  .status.error {
    color: ${makeColor("danger")};
    opacity: 1;
  }
`;

const bannerStyles = css`
  grid-area: banner;
  display: flex;
  align-items: center;
  gap: ${makeSpace(12)};
  padding: ${makeSpace(8)} ${makeSpace(16)};
  background: ${makeColor("warning", { opacity: 0.15 })};
  font-size: ${makeRem(13)};
`;

function saveStatus(studio: ReturnType<typeof useStudio>): { text: string; error?: boolean } {
  if (studio.saving) return { text: "Saving and building…" };
  if (!studio.build.ok) return { text: "Fix the problems to save", error: true };
  if (studio.dirty) return { text: "Unsaved changes" };
  if (studio.lastSave?.error) return { text: studio.lastSave.error, error: true };
  if (studio.lastSave && !studio.lastSave.ok) {
    return { text: "Saved, but the build failed; see the problems", error: true };
  }
  if (studio.lastSave) return { text: "Saved and built" };
  return { text: "" };
}

/** `…/chamfer-studio/.chamfer/tokens.json`: enough to tell projects apart; the title has it all. */
const shortPath = (path: string) => {
  const parts = path.split("/");
  return parts.length > 3 ? `…/${parts.slice(-3).join("/")}` : path;
};

/** Where edits go: the theme, and in dark mode, that only colors are dark. */
function EditingLabel({ theme, mode }: { theme: string; mode: "light" | "dark" }) {
  const where = theme === "default" ? "the default" : `“${theme}”`;
  const title =
    mode === "dark"
      ? `Palette edits go to ${where}'s dark colors. Dark mode is colors only, so every other section edits ${where} for both modes.`
      : theme === "default"
        ? "Edits go to the top-level values, which every theme starts from."
        : `Edits go to the “${theme}” theme. What it doesn't set comes from the default.`;
  return (
    <span className="editing" title={title}>
      Editing {theme}
      {mode === "dark" && " · dark: colors"}
    </span>
  );
}

export function StudioTopBar() {
  const studio = useStudio();
  const { theme, mode, setMode, save, saving, dirty, build, tokensPath } = studio;
  const status = saveStatus(studio);
  return (
    <>
      <header className={styles}>
        <span className="file" title={tokensPath}>
          {shortPath(tokensPath)}
        </span>
        <ThemeSwitch />
        <button
          type="button"
          className="mode"
          title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
          aria-label={`${mode === "light" ? "Light" : "Dark"} mode; switch to ${mode === "light" ? "dark" : "light"}`}
          onClick={() => setMode(mode === "light" ? "dark" : "light")}
        >
          {mode === "light" ? <IconSun03 dxSize={16} /> : <IconMoon2 dxSize={16} />}
        </button>
        <EditingLabel theme={theme} mode={mode} />
        <StudioProblems />
        <span className={status.error ? "status error" : "status"}>{status.text}</span>
        <ButtonRegular
          dxVariant="contained"
          dxSize="dense"
          disabled={!dirty || !build.ok || saving}
          onClick={save}
        >
          Save
        </ButtonRegular>
      </header>
      {studio.changedOnDisk && (
        <div className={bannerStyles}>
          tokens.json changed on disk while you had unsaved edits.
          <ButtonRegular dxVariant="outlined" dxSize="dense" onClick={studio.reload}>
            Load it (drops your edits)
          </ButtonRegular>
        </div>
      )}
    </>
  );
}
