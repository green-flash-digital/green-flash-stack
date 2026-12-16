/**
 * The top bar's problem count, which opens every problem the build found
 * (live, and the last save's until the next edit), each linking to the item
 * it's about. Errors stop a save; warnings don't.
 */
import { useRef } from "react";
import { Link } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { problemLocation, problemScope } from "./editor/item-status";
import { useProblems } from "./editor/Problems";
import { useStudio } from "./studio.context";

const styles = css`
  .count {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    font: inherit;
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(6)};
    background: white;
    cursor: pointer;
    anchor-name: --studio-problems;
  }

  .count .dot {
    width: ${makeRem(8)};
    height: ${makeRem(8)};
    border-radius: 50%;
    background: ${makeColor("success-600")};
  }

  .count.warning .dot {
    background: ${makeColor("warning")};
  }

  .count.error .dot {
    background: ${makeColor("danger")};
  }

  .panel {
    position-anchor: --studio-problems;
    position-area: bottom span-left;
    margin: ${makeSpace(4)} 0 0;
    width: min(${makeRem(440)}, 90vw);
    max-height: 70vh;
    overflow: auto;
    padding: ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    background: white;
    color: inherit;
    box-shadow: 0 ${makeRem(8)} ${makeRem(24)} ${makeColor("neutral", { opacity: 0.2 })};
    font-size: ${makeRem(13)};
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: ${makeSpace(4)};
  }

  li > a,
  li > div {
    display: grid;
    gap: ${makeRem(2)};
    padding: ${makeSpace(8)};
    padding-left: ${makeSpace(12)};
    border-left: ${makeRem(3)} solid;
    border-radius: ${makeRem(4)};
    color: inherit;
    text-decoration: none;
  }

  li > a:hover,
  li > a:focus-visible {
    background: ${makeColor("neutral", { opacity: 0.08 })};
  }

  .error {
    border-color: ${makeColor("danger")};
  }

  .warning {
    border-color: ${makeColor("warning")};
  }

  .path {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  .scope {
    justify-self: start;
    padding: 0 ${makeSpace(4)};
    border-radius: ${makeRem(4)};
    background: ${makeColor("neutral", { opacity: 0.1 })};
    font-size: ${makeRem(11)};
    font-weight: 600;
  }

  .none {
    margin: 0;
    color: ${makeColor("success-700")};
  }
`;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function StudioProblems() {
  const problems = useProblems();
  const { theme, themes, setTheme, setMode } = useStudio();
  const multiTheme = themes.length > 1;
  const panel = useRef<HTMLDivElement>(null);
  const errors = problems.filter((d) => d.level === "error").length;
  const warnings = problems.length - errors;
  const label =
    problems.length === 0
      ? "No problems"
      : [errors && plural(errors, "error"), warnings && plural(warnings, "warning")]
          .filter(Boolean)
          .join(", ");

  return (
    <div className={styles}>
      <button
        type="button"
        className={classes("count", { error: errors > 0, warning: errors === 0 && warnings > 0 })}
        popoverTarget="studio-problems"
      >
        <span className="dot" aria-hidden="true" />
        {label}
      </button>
      <div id="studio-problems" popover="auto" ref={panel} className="panel">
        {problems.length === 0 ? (
          <p className="none">The build found no problems.</p>
        ) : (
          <ul aria-label="Problems">
            {problems.map((d, i) => {
              const at = problemLocation(d.path);
              const scope = problemScope(d.path);
              const scopeLabel = [multiTheme && `${scope.theme} theme`, scope.mode && "dark mode"]
                .filter(Boolean)
                .join(" · ");
              const body = (
                <>
                  {scopeLabel && (
                    <span className="scope" title={`Shows when the top bar is on ${scopeLabel}`}>
                      {scopeLabel}
                      {scope.theme !== theme && " (switches to it)"}
                    </span>
                  )}
                  <span>{d.message}</span>
                  {d.path && <span className="path">{d.path}</span>}
                </>
              );
              return (
                <li key={`${d.code}-${d.path}-${i}`}>
                  {at ? (
                    <Link
                      to={at.href}
                      className={d.level}
                      onClick={() => {
                        // Go where the problem is: its theme, and dark mode for dark values
                        setTheme(scope.theme);
                        if (scope.mode) setMode(scope.mode);
                        panel.current?.hidePopover();
                      }}
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className={d.level}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
