/**
 * A flow diagram for the "Why keyline" page: lanes of steps joined by arrows,
 * read as a before and after. Each step's tone says whether it's where things
 * go wrong or where keyline steps in. Steps run top to bottom; when the page
 * column is wide enough, the lanes sit side by side and their steps line up
 * row by row (so give every lane the same number of steps).
 *
 * Styled with @documints/tokens, like the home page, so it matches the docs.
 */
import type { CSSProperties, ReactNode } from "react";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace,
} from "@documints/tokens";
import { css } from "@linaria/core";

export type FlowTone = "plain" | "manual" | "risk" | "keyline" | "safe";

export type FlowStep = {
  title: string;
  body: ReactNode;
  /** A short label over the title, such as the file or tool. */
  tag?: string;
  tone?: FlowTone;
};

export type FlowLane = {
  label: string;
  /** One line under the label that sums the lane up. */
  summary?: ReactNode;
  /** Colors the lane's label: where things go wrong, or how keyline does it. */
  tone?: "risk" | "keyline";
  steps: FlowStep[];
};

const ARROW_GAP = 28;

const flowStyles = css`
  container-type: inline-size;
  margin: ${makeSpace(32)} 0;
  font-family: ${makeFontFamily("sans")};

  .lanes {
    display: grid;
    gap: ${makeSpace(16)};
  }

  /* Side by side: each lane spans the shared rows (its head, then one per step),
     so a step lines up with the same step in the other lane. */
  @container (min-width: 600px) {
    .lanes {
      grid-template-columns: repeat(var(--lanes), minmax(0, 1fr));
      row-gap: 0;
    }

    .lane {
      display: grid;
      grid-row: span var(--rows);
      grid-template-rows: subgrid;
      row-gap: 0;
    }

    ol {
      grid-row: span var(--steps);
      grid-template-rows: subgrid;
    }
  }

  & > figcaption {
    margin-top: ${makeSpace(12)};
    font-size: ${makeRem(14)};
    line-height: 1.5;
    color: ${makeColor("neutral-600")};
  }

  .lane {
    padding: ${makeSpace(20)};
    border-radius: ${makeRem(16)};
    border: 1px solid ${makeColor("neutral-100")};
    background: ${makeColor("neutral-50")};

    &.risk {
      background: ${makeColor("danger", { opacity: 0.04 })};
      border-color: ${makeColor("danger", { opacity: 0.18 })};
    }

    &.keyline {
      background: ${makeColor("primary", { opacity: 0.05 })};
      border-color: ${makeColor("primary", { opacity: 0.22 })};
    }
  }

  .lane-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    margin-bottom: ${makeSpace(16)};
  }

  .lane-label {
    margin: 0;
    font-size: ${makeRem(12)};
    font-weight: ${makeFontWeight("bold")};
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${makeColor("neutral-700")};
  }

  .risk .lane-label {
    color: ${makeColor("danger-500")};
  }

  .keyline .lane-label {
    color: ${makeColor("primary-700")};
  }

  .lane-summary {
    margin: 0;
    font-size: ${makeRem(15)};
    color: ${makeColor("neutral-700")};
  }

  ol {
    display: grid;
    gap: ${makeRem(ARROW_GAP)};
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    position: relative;
    margin: 0;
    padding: ${makeSpace(12)} ${makeSpace(16)};
    border-radius: ${makeRem(12)};
    border: 1px solid ${makeColor("neutral-200")};
    background: ${makeColor("background")};

    /* The arrow to the next step, centered in the gap. */
    &:not(:last-child)::after {
      content: "↓";
      position: absolute;
      left: 50%;
      top: 100%;
      width: ${makeRem(ARROW_GAP)};
      height: ${makeRem(ARROW_GAP)};
      transform: translateX(-50%);
      display: grid;
      place-items: center;
      font-size: ${makeRem(16)};
      line-height: 1;
      color: ${makeColor("neutral-600")};
    }

    &.manual {
      border-style: dashed;
      border-color: ${makeColor("warning-500")};
      background: ${makeColor("warning", { opacity: 0.06 })};
    }

    &.risk {
      border-color: ${makeColor("danger", { opacity: 0.45 })};
      background: ${makeColor("danger", { opacity: 0.06 })};
    }

    &.keyline {
      border-color: ${makeColor("primary-600")};
      background: ${makeColor("primary", { opacity: 0.1 })};
    }

    &.safe {
      border-color: ${makeColor("primary", { opacity: 0.45 })};
    }
  }

  .tag {
    display: block;
    margin-bottom: ${makeSpace(4)};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(12)};
    color: ${makeColor("neutral-600")};
  }

  .keyline .tag,
  li.keyline .tag {
    color: ${makeColor("primary-800")};
  }

  .title {
    display: block;
    margin-bottom: ${makeSpace(4)};
    font-size: ${makeRem(15)};
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("neutral-900")};
  }

  .body {
    display: block;
    font-size: ${makeRem(14)};
    line-height: 1.5;
    color: ${makeColor("neutral-700")};

    code {
      font-size: ${makeRem(13)};
    }
  }
`;

export function Flow({
  lanes,
  caption,
}: {
  lanes: FlowLane[];
  caption?: ReactNode;
}) {
  const steps = Math.max(...lanes.map((lane) => lane.steps.length));
  return (
    <figure
      className={flowStyles}
      style={
        {
          "--lanes": lanes.length,
          "--steps": steps,
          "--rows": steps + 1,
        } as CSSProperties
      }
    >
      <div className="lanes">
        {lanes.map((lane) => (
          <section
            key={lane.label}
            className={["lane", lane.tone].filter(Boolean).join(" ")}
          >
            <div className="lane-head">
              <h3 className="lane-label">{lane.label}</h3>
              {lane.summary && <p className="lane-summary">{lane.summary}</p>}
            </div>
            <ol>
              {lane.steps.map((step) => (
                <li key={step.title} className={step.tone ?? "plain"}>
                  {step.tag && <span className="tag">{step.tag}</span>}
                  <span className="title">{step.title}</span>
                  <span className="body">{step.body}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
