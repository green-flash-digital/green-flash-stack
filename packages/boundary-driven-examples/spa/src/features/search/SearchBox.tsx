import { useId, useState } from "react";

import {
  makeLayer,
  makeRadius,
  makeReset,
  makeSemanticColor,
  makeSize,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { isSearchEmpty, searchQuery } from "#domain/search";
import { IssueKey } from "#features/issue-attributes";
import { PersonAvatar } from "#features/person";
import { useGet } from "#platform/data";
import { Link } from "#platform/navigation";

import { useDebouncedValue } from "./search.useDebouncedValue.ts";

const boxCSS = css`
  position: relative;
  width: 100%;
  max-width: 480px;
`;

const inputCSS = css`
  ${makeText("body")};
  width: 100%;
  height: ${makeSize("control-sm")};
  padding: 0 ${makeSpace(12)};
  border-radius: ${makeRadius("md")};
  border: 1px solid ${makeSemanticColor("border")};
  background: ${makeSemanticColor("surface-sunken")};
  color: ${makeSemanticColor("text")};
`;

const panelCSS = css`
  position: absolute;
  inset: calc(100% + 4px) 0 auto;
  z-index: ${makeLayer("dropdown")};
  max-height: 420px;
  overflow: auto;
  padding: ${makeSpace(8)};
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("md")};
  background: ${makeSemanticColor("surface")};
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.12);
`;

const groupCSS = css`
  ${makeReset("ul")};
  & + h3 {
    margin-top: ${makeSpace(8)};
  }
`;

const groupTitleCSS = css`
  ${makeText("caption")};
  padding: ${makeSpace(4)} ${makeSpace(8)};
  color: ${makeSemanticColor("text-muted")};
`;

const resultCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};
  padding: ${makeSpace(8)};
  border-radius: ${makeRadius("sm")};
  color: ${makeSemanticColor("text")};
  text-decoration: none;

  &:hover,
  &:focus-visible {
    background: ${makeSemanticColor("surface-sunken")};
  }
`;

const statusCSS = css`
  padding: ${makeSpace(8)};
  color: ${makeSemanticColor("text-muted")};
`;

/** Search across issues, projects and people, with results as you type. */
export function SearchBox() {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(term.trim());
  const panelId = useId();
  const results = useGet(searchQuery(debounced), { shouldLoad: debounced.length >= 2 });

  const close = () => {
    setOpen(false);
    setTerm("");
  };
  const showPanel = open && debounced.length >= 2;

  return (
    <div
      className={boxCSS}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <input
        type="search"
        className={inputCSS}
        placeholder="Search issues, projects, people…"
        aria-label="Search"
        aria-expanded={showPanel}
        aria-controls={panelId}
        value={term}
        onChange={(e) => {
          setTerm(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {showPanel && (
        <div id={panelId} className={panelCSS}>
          {results.isPending ? (
            <p className={statusCSS}>Searching…</p>
          ) : results.error ? (
            <p className={statusCSS}>Search failed: {results.error.message}</p>
          ) : isSearchEmpty(results.data) ? (
            <p className={statusCSS}>No matches for “{debounced}”.</p>
          ) : (
            <>
              {results.data.issues.length > 0 && (
                <>
                  <h3 className={groupTitleCSS}>Issues</h3>
                  <ul className={groupCSS}>
                    {results.data.issues.map((issue) => (
                      <li key={issue.id}>
                        <Link
                          to="issue"
                          params={{ issueId: issue.id }}
                          className={resultCSS}
                          onClick={close}
                        >
                          <IssueKey issue={issue} />
                          {issue.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {results.data.projects.length > 0 && (
                <>
                  <h3 className={groupTitleCSS}>Projects</h3>
                  <ul className={groupCSS}>
                    {results.data.projects.map((project) => (
                      <li key={project.id}>
                        <Link
                          to="project"
                          params={{ projectId: project.id }}
                          className={resultCSS}
                          onClick={close}
                        >
                          {project.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {results.data.people.length > 0 && (
                <>
                  <h3 className={groupTitleCSS}>People</h3>
                  <ul className={groupCSS}>
                    {results.data.people.map((person) => (
                      <li key={person.id}>
                        <Link
                          to="person"
                          params={{ personId: person.id }}
                          className={resultCSS}
                          onClick={close}
                        >
                          <PersonAvatar personId={person.id} />
                          {person.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
