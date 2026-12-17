/**
 * The design-to-code loop on the "Why keyline" page. The design team sits on the
 * left and engineering on the right. The handoff runs across the top, design
 * changes come back across the bottom, and what sits between them is the point
 * of the diagram: a manual gap today, keyline with it. A `broken` arrow is
 * dashed and crossed out where nothing carries the work across.
 *
 * Below 640px of page column, the loop unrolls into a column: design, handoff,
 * the middle, engineering, then the way back.
 *
 * Styled with @documints/tokens, like the home page, so it matches the docs.
 */
import type { ReactNode } from "react";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace,
} from "@documints/tokens";
import { css } from "@linaria/core";

export type LoopSide = {
  tag: string;
  title: string;
  items: ReactNode[];
};

export type LoopArrow = {
  label: string;
  body: ReactNode;
  /** Dashed and crossed out: nothing reliably carries the work across. */
  broken?: boolean;
};

export type LoopMiddle = {
  tag: string;
  title: string;
  body: ReactNode;
};

const loopStyles = css`
  container-type: inline-size;
  margin: ${makeSpace(32)} 0;
  font-family: ${makeFontFamily("sans")};

  .frame {
    padding: ${makeSpace(20)};
    border-radius: ${makeRem(16)};
    border: 1px solid ${makeColor("danger", { opacity: 0.18 })};
    background: ${makeColor("danger", { opacity: 0.04 })};
  }

  &.keyline .frame {
    border-color: ${makeColor("primary", { opacity: 0.22 })};
    background: ${makeColor("primary", { opacity: 0.05 })};
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    margin-bottom: ${makeSpace(20)};
  }

  .label {
    margin: 0;
    font-size: ${makeRem(12)};
    font-weight: ${makeFontWeight("bold")};
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${makeColor("danger-500")};
  }

  &.keyline .label {
    color: ${makeColor("primary-700")};
  }

  .summary {
    margin: 0;
    font-size: ${makeRem(15)};
    color: ${makeColor("neutral-700")};
  }

  /* Narrow: one column, in reading order. */
  .loop {
    display: grid;
    grid-template-areas: "design" "handoff" "middle" "build" "feedback";
    gap: ${makeSpace(8)};
  }

  /* Wide: the two sides span all three rows; the middle column holds the
     handoff, the gap (or keyline) and the way back. */
  @container (min-width: 640px) {
    .loop {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr);
      grid-template-areas:
        "design handoff build"
        "design middle build"
        "design feedback build";
      gap: ${makeSpace(8)} 0;
    }
  }

  .side {
    padding: ${makeSpace(16)};
    border-radius: ${makeRem(12)};
    border: 1px solid ${makeColor("neutral-200")};
    background: ${makeColor("background")};

    &.design {
      grid-area: design;
    }

    &.build {
      grid-area: build;
    }

    ul {
      margin: ${makeSpace(8)} 0 0;
      padding: 0;
      list-style: none;
    }

    li {
      margin: 0;
      padding: ${makeSpace(8)} 0;
      font-size: ${makeRem(14)};
      line-height: 1.45;
      color: ${makeColor("neutral-700")};

      & + li {
        border-top: 1px solid ${makeColor("neutral-100")};
      }
    }
  }

  .tag {
    display: block;
    margin-bottom: ${makeSpace(4)};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(12)};
    color: ${makeColor("neutral-600")};
  }

  .title {
    display: block;
    font-size: ${makeRem(16)};
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("neutral-900")};
  }

  .text {
    margin: ${makeSpace(4)} 0 0;
    font-size: ${makeRem(14)};
    line-height: 1.5;
    color: ${makeColor("neutral-700")};
  }

  /* The middle: the gap today, keyline with it. */
  .middle {
    grid-area: middle;
    align-self: center;
    padding: ${makeSpace(16)};
    border-radius: ${makeRem(12)};
    border: 2px dashed ${makeColor("danger", { opacity: 0.55 })};
    background: ${makeColor("danger", { opacity: 0.07 })};
    text-align: center;

    @container (min-width: 640px) {
      margin-inline: ${makeSpace(16)};
    }
  }

  .middle .tag {
    color: ${makeColor("danger-500")};
  }

  &.keyline .middle {
    border: 2px solid ${makeColor("primary-600")};
    background: ${makeColor("primary", { opacity: 0.12 })};

    .tag {
      color: ${makeColor("primary-800")};
    }
  }

  /* ---- arrows ---- */

  .arrow {
    display: grid;
    grid-template-columns: ${makeRem(24)} minmax(0, 1fr);
    grid-template-areas: "line note";
    column-gap: ${makeSpace(12)};

    &.handoff {
      grid-area: handoff;
    }

    &.feedback {
      grid-area: feedback;
    }

    @container (min-width: 640px) {
      grid-template-columns: none;
      column-gap: 0;
      row-gap: ${makeSpace(8)};
      text-align: center;

      &.handoff {
        grid-template-areas: "line" "note";
        align-self: start;
        margin-top: ${makeSpace(24)};
      }

      &.feedback {
        grid-template-areas: "note" "line";
        align-self: end;
        margin-bottom: ${makeSpace(24)};
      }
    }
  }

  .note {
    grid-area: note;
    margin: 0;
    padding: 0 ${makeSpace(8)};
    font-size: ${makeRem(13)};
    line-height: 1.45;
    color: ${makeColor("neutral-700")};

    strong {
      display: block;
      font-size: ${makeRem(14)};
      font-weight: ${makeFontWeight("semi-bold")};
      color: ${makeColor("neutral-900")};
    }
  }

  /* The line: two segments, a break when broken, and a head. Column-wise when
     narrow; across when wide. The way back runs reversed. */
  .line {
    --ink: ${makeColor("primary-600")};
    grid-area: line;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: ${makeRem(64)};
    color: var(--ink);

    @container (min-width: 640px) {
      flex-direction: row;
      min-height: 0;
      height: ${makeRem(24)};
    }
  }

  .feedback .line {
    flex-direction: column-reverse;

    @container (min-width: 640px) {
      flex-direction: row-reverse;
    }
  }

  .seg {
    flex: 1;
    border-left: 2px solid var(--ink);

    @container (min-width: 640px) {
      border-left: 0;
      border-top: 2px solid var(--ink);
    }
  }

  .tip {
    flex: none;
    width: ${makeRem(10)};
    height: ${makeRem(10)};
    background: var(--ink);
    clip-path: polygon(0 0, 100% 50%, 0 100%);
    transform: rotate(90deg);

    @container (min-width: 640px) {
      transform: none;
    }
  }

  .feedback .tip {
    transform: rotate(-90deg);

    @container (min-width: 640px) {
      transform: rotate(180deg);
    }
  }

  .broken {
    .line {
      --ink: ${makeColor("danger-500")};
    }

    .seg {
      border-style: dashed;
    }

    .cut {
      display: grid;
      place-items: center;
      flex: none;
      width: ${makeRem(24)};
      height: ${makeRem(24)};
      margin: ${makeSpace(4)};
      border-radius: 999px;
      border: 1.5px solid var(--ink);
      background: ${makeColor("background")};
      font-size: ${makeRem(12)};
      font-weight: ${makeFontWeight("bold")};
      line-height: 1;
    }
  }
`;

function Arrow({
  kind,
  arrow,
}: {
  kind: "handoff" | "feedback";
  arrow: LoopArrow;
}) {
  return (
    <div
      className={["arrow", kind, arrow.broken && "broken"]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="line" aria-hidden="true">
        <span className="seg" />
        {arrow.broken && <span className="cut">✕</span>}
        <span className="seg" />
        <span className="tip" />
      </span>
      <p className="note">
        <strong>{arrow.label}</strong>
        {arrow.body}
      </p>
    </div>
  );
}

function Side({ area, side }: { area: "design" | "build"; side: LoopSide }) {
  return (
    <section className={`side ${area}`}>
      <span className="tag">{side.tag}</span>
      <span className="title">{side.title}</span>
      <ul>
        {side.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function Loop({
  label,
  summary,
  tone = "risk",
  design,
  build,
  handoff,
  middle,
  feedback,
}: {
  label: string;
  summary?: ReactNode;
  tone?: "risk" | "keyline";
  design: LoopSide;
  build: LoopSide;
  handoff: LoopArrow;
  middle: LoopMiddle;
  feedback: LoopArrow;
}) {
  return (
    <figure className={[loopStyles, tone].join(" ")}>
      <div className="frame">
        <div className="head">
          <h3 className="label">{label}</h3>
          {summary && <p className="summary">{summary}</p>}
        </div>
        <div className="loop">
          <Side area="design" side={design} />
          <Arrow kind="handoff" arrow={handoff} />
          <div className="middle">
            <span className="tag">{middle.tag}</span>
            <span className="title">{middle.title}</span>
            <p className="text">{middle.body}</p>
          </div>
          <Side area="build" side={build} />
          <Arrow kind="feedback" arrow={feedback} />
        </div>
      </div>
    </figure>
  );
}
