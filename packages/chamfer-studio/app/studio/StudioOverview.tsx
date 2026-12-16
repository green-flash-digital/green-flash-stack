/**
 * /config/overview: every check for the theme picked in the top bar, in both
 * modes, by section, worst first, each linking to its item. The same statuses
 * as the sections' lists, so the Overview and a section never disagree.
 */
import { Link } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import type { ItemStatus } from "./editor/item-status";
import { problemLocation } from "./editor/item-status";
import { useProblems } from "./editor/Problems";
import { collectChecks, type CheckedItem } from "./overview-checks";
import { useStudio } from "./studio.context";
import { useFontAvailability } from "./typography/StudioFonts";
import { typographyOf } from "./typography/typography";

const styles = css`
  grid-area: body;
  overflow: auto;
  padding: ${makeSpace(24)};

  h1 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(20)};
  }

  .description {
    margin: 0 0 ${makeSpace(16)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  .totals {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(16)};
    margin: 0 0 ${makeSpace(24)};
    font-size: ${makeRem(14)};
  }

  .totals span {
    display: inline-flex;
    align-items: center;
    gap: ${makeSpace(8)};
  }

  .sections {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(320)}, 1fr));
    gap: ${makeSpace(16)};
    align-items: start;
  }

  .section {
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    overflow: hidden;
  }

  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(12)} ${makeSpace(16)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
    color: inherit;
    text-decoration: none;

    &:hover strong {
      text-decoration: underline;
    }

    strong {
      font-size: ${makeRem(15)};
    }

    span {
      font-size: ${makeRem(12)};
      opacity: 0.7;
    }
  }

  ul {
    list-style: none;
    margin: 0;
    padding: ${makeSpace(4)} 0;
  }

  li a {
    display: grid;
    grid-template-columns: ${makeRem(8)} minmax(${makeRem(72)}, auto) minmax(0, 1fr);
    align-items: baseline;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(4)} ${makeSpace(16)};
    color: inherit;
    text-decoration: none;
    font-size: ${makeRem(13)};

    &:hover,
    &:focus-visible {
      background: ${makeColor("neutral", { opacity: 0.06 })};
    }
  }

  .name {
    font-weight: 600;
  }

  .label {
    opacity: 0.75;
  }

  .empty {
    margin: 0;
    padding: ${makeSpace(12)} ${makeSpace(16)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  .dot {
    width: ${makeRem(8)};
    height: ${makeRem(8)};
    border-radius: 50%;
    flex: none;
  }

  /* In a row that wraps, the dot stays on the first line. */
  li .dot {
    align-self: start;
    margin-top: 0.45em;
  }

  .dot[data-status="ok"] {
    background: ${makeColor("success-600")};
  }

  .dot[data-status="warning"] {
    background: ${makeColor("warning")};
  }

  .dot[data-status="error"] {
    background: ${makeColor("danger")};
  }

  .dot[data-status="unchecked"] {
    border: 1px solid ${makeColor("neutral", { opacity: 0.5 })};
  }

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(8)};
    font-size: ${makeRem(16)};
  }

  .path {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const ORDER: Record<ItemStatus, number> = { error: 0, warning: 1, unchecked: 2, ok: 3 };
const STATUS_TEXT: Record<ItemStatus, string> = {
  error: "Error",
  warning: "Warning",
  unchecked: "Not checked",
  ok: "Passes"
};

const byWorst = (a: CheckedItem, b: CheckedItem) => ORDER[a.status] - ORDER[b.status];
const count = (items: CheckedItem[], status: ItemStatus) =>
  items.filter((i) => i.status === status).length;

function Dot({ status }: { status: ItemStatus }) {
  return <span className="dot" data-status={status} aria-hidden="true" />;
}

export function StudioOverview() {
  const { draft, css: rootCss, theme } = useStudio();
  const problems = useProblems();
  const fontNames = Object.values(typographyOf(draft, theme).font).map((f) => f.name);
  const fontAvailable = useFontAvailability(fontNames);

  if (!rootCss) return <div className={styles}>Building…</div>;
  const { sections, other } = collectChecks({ draft, rootCss, theme, problems, fontAvailable });
  const all = sections.flatMap((s) => s.items);
  const otherErrors = other.filter((d) => d.level === "error").length;
  const errors = count(all, "error") + otherErrors;
  const warnings = count(all, "warning") + other.length - otherErrors;
  const totals: [ItemStatus, number, string][] = [
    ["error", errors, errors === 1 ? "error" : "errors"],
    ["warning", warnings, warnings === 1 ? "warning" : "warnings"],
    ["unchecked", count(all, "unchecked"), "not checked"],
    ["ok", count(all, "ok"), "passing"]
  ];

  return (
    <div className={styles}>
      <h1>Overview</h1>
      <p className="description">
        Every check for the “{theme}” theme, in light and dark mode. Pick another theme in the top
        bar.
      </p>
      <p className="totals">
        {totals.map(([status, n, word]) => (
          <span key={status}>
            <Dot status={status} />
            {n} {word}
          </span>
        ))}
      </p>

      <div className="sections">
        {sections.map((section) => {
          const problemCount = section.items.filter(
            (i) => i.status === "error" || i.status === "warning"
          ).length;
          return (
            <section key={section.route} className="section" aria-label={section.title}>
              <Link to={`/config/${section.route}`} className="section-head">
                <strong>{section.title}</strong>
                <span>
                  {section.items.length === 0
                    ? "Nothing yet"
                    : problemCount === 0
                      ? `${count(section.items, "ok")} of ${section.items.length} pass`
                      : `${problemCount} of ${section.items.length} with problems`}
                </span>
              </Link>
              {section.items.length === 0 ? (
                <p className="empty">Nothing to check yet.</p>
              ) : (
                <ul>
                  {[...section.items].sort(byWorst).map((i) => (
                    <li key={i.id}>
                      <Link to={i.href} title={i.label}>
                        <Dot status={i.status} />
                        <span className="name">{i.name}</span>
                        <span className="label">
                          <span className="sr-only">{STATUS_TEXT[i.status]}: </span>
                          {i.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {other.length > 0 && (
        <>
          <h2>Other problems</h2>
          <div className="section">
            <ul>
              {other.map((d, i) => {
                const href = problemLocation(d.path)?.href;
                const body = (
                  <>
                    <Dot status={d.level} />
                    <span className="path">{d.path ?? d.code}</span>
                    <span className="label">{d.message}</span>
                  </>
                );
                return (
                  <li key={`${d.code}-${d.path}-${i}`}>
                    {href ? <Link to={href}>{body}</Link> : <a>{body}</a>}
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
