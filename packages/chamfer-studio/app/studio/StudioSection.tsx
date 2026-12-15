/**
 * One section's page: its editor on the left (with the live problems under
 * it) and its preview on the right.
 */
import type { ReactNode } from "react";

import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import type { Section } from "./sections";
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

  h1 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(20)};
  }

  .description {
    margin: 0 0 ${makeSpace(16)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  .preview {
    overflow: auto;
    min-height: 0;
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
  return (
    <div className={styles}>
      <div className="config">
        <div className="editor">
          <h1>{section.title}</h1>
          <p className="description">{section.description}</p>
          {editor}
        </div>
        <StudioDiagnostics />
      </div>
      <div className="preview">
        <StudioPreview>{preview}</StudioPreview>
      </div>
    </div>
  );
}
