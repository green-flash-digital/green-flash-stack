/**
 * /config/overview: every check for the theme picked in the top bar, in both
 * modes, by section, worst first, each linking to its item. The same statuses
 * as the sections' lists, so the Overview and a section never disagree.
 */
import { Link } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@keylinejs/studio-tokens";
import { css } from "@linaria/core";

import type { ItemStatus } from "./editor/item-status";
import { problemLocation } from "./editor/item-status";
import { useProblems } from "./editor/Problems";
import { collectChecks, type CheckedItem, type SectionChecks } from "./overview-checks";
import { useStudio } from "./studio.context";
import { useFontAvailability } from "./typography/StudioFonts";
import { typographyOf } from "./typography/typography";

const styles = css`
  grid-area: body;
  overflow: auto;
  padding: ${makeSpace(24)};

  & > * {
    max-width: ${makeRem(960)};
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

  /* One row per section: name and overall health on the left, every check on the right. */
  container-type: inline-size;

  .sections {
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
  }

  .sections > li {
    display: grid;
    grid-template-columns: ${makeRem(200)} minmax(0, 1fr);
    gap: ${makeSpace(24)};
    padding: ${makeSpace(16)} ${makeSpace(8)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
  }

  .summary {
    display: grid;
    align-content: start;
    gap: ${makeSpace(8)};
  }

  .title {
    width: fit-content;
    color: inherit;
    font-size: ${makeRem(15)};
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .health {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
  }

  .tally {
    font-size: ${makeRem(12)};
    opacity: 0.7;
    font-variant-numeric: tabular-nums;
  }

  /* how the section's checks split, at a glance; the text says the same */
  .bar {
    display: flex;
    width: 100%;
    max-width: ${makeRem(160)};
    height: ${makeRem(6)};
    border-radius: 999px;
    overflow: hidden;
    background: ${makeColor("neutral", { opacity: 0.12 })};

    span[data-status="ok"] {
      background: ${makeColor("success-600")};
    }
    span[data-status="warning"] {
      background: ${makeColor("warning")};
    }
    span[data-status="error"] {
      background: ${makeColor("danger")};
    }
    span[data-status="unchecked"] {
      background: ${makeColor("neutral", { opacity: 0.3 })};
    }
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: ${makeSpace(4)};
    padding: 0 ${makeSpace(8)};
    border-radius: 999px;
    font-size: ${makeRem(12)};
    font-weight: 600;
    line-height: 1.7;

    &[data-status="ok"] {
      background: ${makeColor("success-600", { opacity: 0.14 })};
    }
    &[data-status="warning"] {
      background: ${makeColor("warning", { opacity: 0.16 })};
    }
    &[data-status="error"] {
      background: ${makeColor("danger", { opacity: 0.14 })};
    }
    &[data-status="unchecked"] {
      background: ${makeColor("neutral", { opacity: 0.1 })};
    }
  }

  .checks {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .checks li a {
    display: grid;
    grid-template-columns: ${makeRem(8)} ${makeRem(128)} minmax(0, 1fr);
    align-items: baseline;
    gap: ${makeSpace(12)};
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border-radius: ${makeRem(4)};
    color: inherit;
    text-decoration: none;
    font-size: ${makeRem(13)};

    &:hover,
    &:focus-visible {
      background: ${makeColor("neutral", { opacity: 0.06 })};
    }
  }

  .empty {
    margin: 0;
    padding: ${makeSpace(4)} ${makeSpace(8)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  .name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .label {
    opacity: 0.75;
  }

  .dot {
    width: ${makeRem(8)};
    height: ${makeRem(8)};
    border-radius: 50%;
    flex: none;
  }

  /* In a row that wraps, the dot stays on the first line. */
  li a .dot {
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

  /* narrow: the checks drop under the name */
  @container (max-width: ${makeRem(640)}) {
    .sections > li {
      grid-template-columns: minmax(0, 1fr);
      gap: ${makeSpace(12)};
    }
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

function ItemRow({ item }: { item: CheckedItem }) {
  return (
    <li>
      <Link to={item.href} title={item.label}>
        <Dot status={item.status} />
        <span className="name">{item.name}</span>
        <span className="label">
          <span className="sr-only">{STATUS_TEXT[item.status]}: </span>
          {item.label}
        </span>
      </Link>
    </li>
  );
}

/** The worst status in a section, and how to say it in a few words. */
function sectionStatus(items: CheckedItem[]): [ItemStatus, string] {
  const errors = count(items, "error");
  const warnings = count(items, "warning");
  if (errors > 0) return ["error", `${errors} ${errors === 1 ? "error" : "errors"}`];
  if (warnings > 0) return ["warning", `${warnings} ${warnings === 1 ? "warning" : "warnings"}`];
  if (items.length === 0) return ["unchecked", "Nothing yet"];
  if (count(items, "ok") === 0) return ["unchecked", "Not checked"];
  // some checks didn't run (a role with no On), so "All pass" would overstate it
  if (count(items, "unchecked") > 0) return ["ok", "No problems"];
  return ["ok", "All pass"];
}

/** One section: its name and overall health on the left, every check on the right. */
function SectionHealth({ section }: { section: SectionChecks }) {
  const items = [...section.items].sort(byWorst);
  const [status, summary] = sectionStatus(items);
  return (
    <li>
      <div className="summary">
        <Link to={`/config/${section.route}`} className="title">
          {section.title}
        </Link>
        <span className="health">
          <span className="pill" data-status={status}>
            <Dot status={status} />
            {summary}
          </span>
          {items.length > 0 && (
            <span className="tally">
              {count(items, "ok")} of {items.length} pass
            </span>
          )}
        </span>
        {items.length > 0 && (
          <span className="bar" aria-hidden="true">
            {(["error", "warning", "unchecked", "ok"] as const).map((s) => {
              const n = count(items, s);
              return n > 0 ? <span key={s} data-status={s} style={{ flexGrow: n }} /> : null;
            })}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="empty">Nothing to check yet.</p>
      ) : (
        <ul className="checks" aria-label={`${section.title} checks`}>
          {items.map((i) => (
            <ItemRow key={i.id} item={i} />
          ))}
        </ul>
      )}
    </li>
  );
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

      <ul className="sections">
        {sections.map((section) => (
          <SectionHealth key={section.route} section={section} />
        ))}
      </ul>

      {other.length > 0 && (
        <>
          <h2>Other problems</h2>
          <div>
            <ul className="checks">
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
