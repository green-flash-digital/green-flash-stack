/**
 * What the live build (and the last save's real build) found: errors stop a
 * save; warnings don't.
 */
import type { Diagnostic } from "@chamfer-css/core/client";
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { useStudio } from "./studio.context";

const styles = css`
  border-top: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  padding: ${makeSpace(12)} ${makeSpace(16)};
  font-size: ${makeRem(12)};
  max-height: 40%;
  overflow: auto;

  h4 {
    margin: 0 0 ${makeSpace(8)};
    font-size: ${makeRem(12)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: ${makeSpace(8)};
  }

  li {
    display: grid;
    gap: ${makeRem(2)};
    padding-left: ${makeSpace(8)};
    border-left: ${makeRem(3)} solid;
  }

  .error {
    border-color: ${makeColor("danger")};
  }

  .warning {
    border-color: ${makeColor("warning")};
  }

  .path {
    font-family: ${makeFontFamily("consolas")};
    opacity: 0.7;
  }

  .ok {
    color: ${makeColor("success-700")};
  }
`;

function List({ title, diagnostics }: { title: string; diagnostics: Diagnostic[] }) {
  return (
    <>
      <h4>{title}</h4>
      <ul>
        {diagnostics.map((d, i) => (
          <li key={`${d.code}-${d.path}-${i}`} className={d.level}>
            {d.path && <span className="path">{d.path}</span>}
            <span>{d.message}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function StudioDiagnostics() {
  const { build, lastSave, dirty } = useStudio();
  // The real build's findings stay relevant until the next edit.
  const saveDiagnostics = !dirty && lastSave ? lastSave.diagnostics : [];
  return (
    <div className={styles}>
      {build.diagnostics.length === 0 ? (
        <h4 className="ok">No problems</h4>
      ) : (
        <List title={`Problems (${build.diagnostics.length})`} diagnostics={build.diagnostics} />
      )}
      {saveDiagnostics.length > 0 && (
        <List title="Last save's build" diagnostics={saveDiagnostics} />
      )}
    </div>
  );
}
