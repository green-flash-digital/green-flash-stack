/** File, theme and mode switchers, the problem count, and Save. */
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { IconMoon2 } from "~/icons/IconMoon2";
import { IconSun03 } from "~/icons/IconSun03";

import { useStudio } from "./studio.context";
import { StudioProblems } from "./StudioProblems";

const styles = css`
  grid-area: top;
  display: flex;
  align-items: center;
  gap: ${makeSpace(16)};
  padding: ${makeSpace(8)} ${makeSpace(16)};
  border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  font-size: ${makeRem(13)};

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

export function StudioTopBar() {
  const studio = useStudio();
  const { themes, theme, setTheme, mode, setMode, save, saving, dirty, build, tokensPath } = studio;
  const status = saveStatus(studio);
  return (
    <>
      <header className={styles}>
        <span className="file" title={tokensPath}>
          {tokensPath}
        </span>
        <label>
          Theme
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            {themes.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="mode"
          title={`Preview in ${mode === "light" ? "dark" : "light"} mode`}
          onClick={() => setMode(mode === "light" ? "dark" : "light")}
        >
          {mode === "light" ? <IconSun03 dxSize={16} /> : <IconMoon2 dxSize={16} />}
        </button>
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
