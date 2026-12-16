/**
 * The breakpoints preview: the layouts the breakpoints make, on a bar of
 * viewport widths; which layout people get when they zoom in (WCAG 1.4.10:
 * a 1280px screen at 400% is 320px wide, and must not scroll sideways); and
 * the makeResponsive call and media query for each layout.
 */
import type { CSSProperties } from "react";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { previewPageStyles } from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { useStudio } from "../studio.context";
import {
  breakpointTokens,
  mediaQuery,
  rangeAt,
  ranges,
  REFERENCE_SCREEN,
  REFLOW_WIDTH,
  responsiveCall,
  ZOOM_LEVELS,
  type Range
} from "./breakpoints";

const styles = css`
  background: white;
  color: ${makeColor("neutral-dark")};

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(12)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  code,
  .mono {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  /* The bar: one segment per layout, as wide as the widths it covers. */
  .bar {
    position: relative;
    display: flex;
    height: ${makeRem(72)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.25 })};
    border-radius: ${makeRem(8)};
    overflow: hidden;
  }

  .segment {
    display: grid;
    align-content: center;
    gap: ${makeRem(2)};
    min-width: 0;
    padding: 0 ${makeSpace(8)};
    border-left: 1px solid ${makeColor("neutral", { opacity: 0.25 })};
    font-size: ${makeRem(12)};
    overflow: hidden;
    white-space: nowrap;

    &:first-child {
      border-left: 0;
    }

    strong {
      font-size: ${makeRem(13)};
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .marks {
    position: relative;
    height: ${makeRem(56)};
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(11)};
  }

  .mark {
    position: absolute;
    top: 0;
    padding-left: ${makeSpace(4)};
    border-left: 2px solid ${makeColor("neutral-dark")};
    white-space: nowrap;
    line-height: 1.3;

    &.reflow {
      border-color: ${makeColor("danger")};
      top: ${makeRem(24)};
    }
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: ${makeRem(13)};
  }

  th,
  td {
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
    text-align: left;
    vertical-align: top;
  }

  th {
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  tr.reflow td {
    background: ${makeColor("warning", { opacity: 0.12 })};
  }

  .note {
    display: block;
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(12)};
    opacity: 0.8;
  }
`;

/** Segment shades, narrow to wide, so neighbors are told apart. */
const SHADES = [0.04, 0.1, 0.16, 0.22, 0.28, 0.34];

const rangeName = (r: Range) => r.from?.name ?? `below ${r.to?.name ?? "every breakpoint"}`;
const rangeWidths = (r: Range) => `${r.min}${r.max === undefined ? "px+" : `–${r.max}px`}`;

export function BreakpointsPreview() {
  const { css: rootCss, draft, theme } = useStudio();
  const breakpoints = breakpointTokens(rootCss, draft.prefix ?? "", theme);

  if (!rootCss) return <p>Building…</p>;
  if (breakpoints.length === 0) return <p>Add a breakpoint to see it here.</p>;

  const all = ranges(breakpoints);
  const widest = breakpoints[breakpoints.length - 1].px;
  // Room for the widest layout to show, and for a 1280px screen at 100%.
  const scale = Math.max(widest * 1.25, REFERENCE_SCREEN * 1.1);
  const pct = (px: number) => `${(px / scale) * 100}%`;
  const reflow = rangeAt(all, REFLOW_WIDTH);

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary" style={{ marginTop: makeSpace(24) }}>
        {breakpoints.length} breakpoints make {all.length} layouts. At 400% zoom a{" "}
        {REFERENCE_SCREEN}px screen is {REFLOW_WIDTH}px wide and gets the{" "}
        <strong>{reflow ? rangeName(reflow) : "first"}</strong> layout, which must work without
        scrolling sideways (WCAG 1.4.10).
      </p>

      <h2>
        Layouts{" "}
        <InfoTip label="Layouts">
          Viewport widths from 0 to {Math.round(scale)}px, to scale. Each layout starts at its
          breakpoint and runs to the next. The marks below are a {REFERENCE_SCREEN}px screen at each
          zoom level: zooming in narrows the viewport in CSS px, so people who zoom get the narrow
          layouts.
        </InfoTip>
      </h2>
      <div className="bar">
        {all.map((r, i) => {
          const end = r.max === undefined ? scale : r.max + 1;
          const style: CSSProperties = {
            width: pct(end - r.min),
            background: makeColor("primary", { opacity: SHADES[i % SHADES.length] })
          };
          const body = (
            <>
              <strong>
                {r.from ? (
                  <ItemLink id={`breakpoint.${r.from.name}`}>{r.from.name}</ItemLink>
                ) : (
                  rangeName(r)
                )}
              </strong>
              <span className="mono">{rangeWidths(r)}</span>
            </>
          );
          return r.from ? (
            <PreviewItem
              key={r.from.name}
              id={`breakpoint.${r.from.name}`}
              className="segment"
              style={style}
            >
              {body}
            </PreviewItem>
          ) : (
            <div key="below" className="segment" style={style}>
              {body}
            </div>
          );
        })}
      </div>
      <div className="marks" aria-hidden="true">
        {ZOOM_LEVELS.map((zoom) => {
          const width = Math.round((REFERENCE_SCREEN * 100) / zoom);
          return (
            <span
              key={zoom}
              className={classes("mark", { reflow: width <= REFLOW_WIDTH })}
              style={{ left: pct(width) }}
            >
              {zoom}%
              <br />
              {width}px
            </span>
          );
        })}
      </div>

      <h2>
        Zoom{" "}
        <InfoTip label="Zoom">
          A {REFERENCE_SCREEN}px wide screen at each zoom level: the width your CSS sees, and the
          layout it gets. Media queries in px follow zoom but not the browser&apos;s text-size
          setting.
        </InfoTip>
      </h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Zoom</th>
            <th scope="col">Viewport</th>
            <th scope="col">Layout</th>
          </tr>
        </thead>
        <tbody>
          {ZOOM_LEVELS.map((zoom) => {
            const width = Math.round((REFERENCE_SCREEN * 100) / zoom);
            const r = rangeAt(all, width);
            const isReflow = width <= REFLOW_WIDTH;
            return (
              <tr key={zoom} className={classes({ reflow: isReflow })}>
                <td>{zoom}%</td>
                <td className="mono">{width}px</td>
                <td>
                  {r?.from ? (
                    <ItemLink id={`breakpoint.${r.from.name}`}>{r.from.name}</ItemLink>
                  ) : (
                    ((r && rangeName(r)) ?? "?")
                  )}
                  {isReflow && (
                    <span className="note">
                      Must work without scrolling sideways (WCAG 1.4.10 Reflow, AA).
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>
        In code{" "}
        <InfoTip label="In code">
          The makeResponsive call for each layout, and the media query it writes.
        </InfoTip>
      </h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Layout</th>
            <th scope="col">Widths</th>
            <th scope="col">makeResponsive</th>
          </tr>
        </thead>
        <tbody>
          {all.map((r) => (
            <tr key={r.from?.name ?? "below"}>
              <td>
                {r.from ? (
                  <ItemLink id={`breakpoint.${r.from.name}`}>{r.from.name}</ItemLink>
                ) : (
                  rangeName(r)
                )}
              </td>
              <td className="mono">{rangeWidths(r)}</td>
              <td>
                <code>{responsiveCall(r)}</code>
                <span className="note mono">{mediaQuery(r)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
