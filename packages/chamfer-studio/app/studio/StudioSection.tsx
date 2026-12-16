/**
 * One section's page: its editor on the left (with the live problems under
 * it) and its preview on the right.
 */
import { useRef, type ReactNode } from "react";
import { NavLink } from "react-router";

import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { useScrollSelectedIntoView } from "./editor/PreviewItem";
import type { Section } from "./sections";
import { useStudio } from "./studio.context";
import { StudioDiagnostics } from "./StudioDiagnostics";
import { StudioPreview } from "./StudioPreview";

const styles = css`
  grid-area: body;
  display: grid;
  grid-template-columns: minmax(${makeRem(320)}, ${makeRem(420)}) 1fr;
  min-height: 0;

  .config {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-right: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  }

  .editor {
    flex: 1;
    overflow: auto;
    padding: ${makeSpace(16)};
  }

  /* The page's title sits above every section: a divider, then the sections. */
  .page-head {
    margin: 0 0 ${makeSpace(24)};
    padding-bottom: ${makeSpace(16)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};

    /* Tabs sit on the divider, so it doubles as their baseline. */
    &:has(.tabs) {
      padding-bottom: 0;
    }
  }

  h1 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(20)};
  }

  .description {
    margin: 0;
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  .tabs {
    display: flex;
    gap: ${makeSpace(4)};
    margin: ${makeSpace(12)} 0 -1px;

    a {
      padding: ${makeSpace(8)} ${makeSpace(12)};
      border-bottom: 2px solid transparent;
      font-size: ${makeRem(14)};
      color: inherit;
      opacity: 0.7;
      text-decoration: none;

      &:hover {
        opacity: 1;
      }

      &.active {
        opacity: 1;
        border-bottom-color: ${makeColor("primary-500")};
      }
    }
  }

  .preview {
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
  }

  .preview-scroll {
    flex: 1;
    overflow: auto;
    min-height: 0;
  }

  .stale {
    margin: 0;
    padding: ${makeSpace(8)} ${makeSpace(16)};
    background: ${makeColor("warning", { opacity: 0.15 })};
    border-bottom: 1px solid ${makeColor("warning", { opacity: 0.4 })};
    font-size: ${makeRem(13)};
  }
`;

export function StudioSection({
  section,
  editor,
  preview
}: {
  section: Section;
  editor: ReactNode;
  preview: ReactNode;
}) {
  const { build, css } = useStudio();
  // css is the last good build; build.css is undefined while the draft has errors.
  const stale = build.css === undefined && css !== "";
  // The selected item, outlined in the preview, scrolls into view.
  const previewScroll = useRef<HTMLDivElement>(null);
  useScrollSelectedIntoView(previewScroll, css !== "");
  return (
    <div className={styles}>
      <div className="config">
        <div className="editor">
          <header className="page-head">
            <h1>{section.title}</h1>
            <p className="description">{section.description}</p>
            {section.tabs && (
              <nav className="tabs" aria-label={`${section.title} pages`}>
                {section.tabs.map((t) => (
                  <NavLink key={t.id} to={`/config/${section.id}/${t.id}`}>
                    {t.title}
                  </NavLink>
                ))}
              </nav>
            )}
          </header>
          {editor}
        </div>
        <StudioDiagnostics />
      </div>
      <div className="preview">
        {stale && (
          <p className="stale" role="status">
            The draft has errors, so this shows the last version that built. Fix the problems on the
            left to see your latest edits.
          </p>
        )}
        <div className="preview-scroll" ref={previewScroll}>
          <StudioPreview>{preview}</StudioPreview>
        </div>
      </div>
    </div>
  );
}
