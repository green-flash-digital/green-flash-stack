/**
 * The containers preview: a container you can resize (drag its corner, or
 * pick a width), running real @container queries at your widths, with the
 * layout that applies at its current width; the layouts to scale; and the
 * makeContainerQuery call for each.
 *
 * Accessibility: a container is never wider than the viewport, so at 400%
 * zoom (a 1280px screen is 320px wide, WCAG 1.4.10) a component only gets
 * its layouts up to 320px. Those must work without scrolling sideways.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import {
  mediaQuery,
  rangeAt,
  ranges,
  REFLOW_WIDTH,
  responsiveCall,
  type Range
} from "../breakpoints/breakpoints";
import { previewPageStyles, PreviewToolbar } from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { useStudio } from "../studio.context";
import { containersOf, widthList } from "./containers";

const DEMO = "studio-demo";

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

  .sizes {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(12)};
  }

  .sizes button {
    font: inherit;
    font-size: ${makeRem(12)};
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.25 })};
    border-radius: ${makeRem(6)};
    background: white;
    cursor: pointer;
  }

  .sizes button.reflow {
    border-color: ${makeColor("danger", { opacity: 0.5 })};
  }

  /* The container: resizable from its corner, never past the preview. */
  /* Sized by its content box: what @container measures, and what the width buttons set. */
  .demo {
    box-sizing: content-box;
    container: ${DEMO} / inline-size;
    resize: horizontal;
    overflow: hidden;
    min-width: ${makeRem(160)};
    max-width: calc(100% - ${makeSpace(12)} * 2 - 4px);
    padding: ${makeSpace(12)};
    border: 2px dashed ${makeColor("primary", { opacity: 0.6 })};
    border-radius: ${makeRem(8)};
  }

  .demo-head {
    display: grid;
    gap: ${makeSpace(4)};
    margin-bottom: ${makeSpace(12)};
    font-size: ${makeRem(12)};
  }

  .demo-card {
    display: grid;
    gap: ${makeSpace(12)};
    padding: ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("neutral", { opacity: 0.06 })};
  }

  .demo-media {
    min-height: ${makeRem(72)};
    border-radius: ${makeRem(4)};
    background: ${makeColor("primary", { opacity: 0.25 })};
  }

  .demo-card p {
    margin: 0;
    font-size: ${makeRem(14)};
    line-height: 1.5;
  }

  .active {
    font-weight: ${makeFontWeight("semi-bold")};
  }

  .bar {
    display: flex;
    height: ${makeRem(64)};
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

    /* The demo's layout: a bar along the bottom, so it doesn't look like the selection. */
    &.current {
      box-shadow: inset 0 -${makeRem(4)} 0 ${makeColor("primary")};
    }
  }

  .marks {
    position: relative;
    height: ${makeRem(32)};
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(11)};
  }

  .mark {
    position: absolute;
    top: 0;
    padding-left: ${makeSpace(4)};
    border-left: 2px solid ${makeColor("danger")};
    white-space: nowrap;
    line-height: 1.3;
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

  .note {
    display: block;
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(12)};
    opacity: 0.8;
  }
`;

const SHADES = [0.04, 0.1, 0.16, 0.22, 0.28, 0.34];
const rangeName = (r: Range) => r.from?.name ?? `below ${r.to?.name ?? "every width"}`;
const rangeWidths = (r: Range) => `${r.min}${r.max === undefined ? "px+" : `–${r.max}px`}`;
const containerCall = (r: Range, name: string) =>
  responsiveCall(r).replace("makeResponsive({ ", `makeContainerQuery({ name: "${name}", `);
const containerQuery = (r: Range, name: string) =>
  mediaQuery(r).replace("@media ", `@container ${name} `);

/** The demo card's layout: stacked, then side by side from the first width. */
function demoCss(first: number | undefined) {
  if (first === undefined) return "";
  return `@container ${DEMO} (min-width: ${first}px) {
  [data-demo-card] { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); align-items: start; }
}`;
}

export function ContainersPreview() {
  const { draft } = useStudio();
  const containers = containersOf(draft);
  const widths = widthList(containers);
  const all = ranges(widths);
  const [name, setName] = useState<string | undefined>(undefined);
  const shownName = name && containers.names.includes(name) ? name : containers.names[0];

  // The demo's width as the browser lays it out: dragging the corner changes it.
  const demo = useRef<HTMLDivElement>(null);
  const [demoWidth, setDemoWidth] = useState<number | undefined>(undefined);
  useEffect(() => {
    const el = demo.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setDemoWidth(Math.round(entry.contentBoxSize[0]?.inlineSize ?? entry.contentRect.width))
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [widths.length]);
  const setWidth = (px: number) => {
    if (demo.current) demo.current.style.width = `${px}px`;
  };

  if (containers.names.length === 0 && widths.length === 0) {
    return <p>Add a container and a width to see them here.</p>;
  }
  if (widths.length === 0) return <p>Add a width to see where layouts change.</p>;

  const widest = widths[widths.length - 1].px;
  const scale = Math.max(widest * 1.25, REFLOW_WIDTH * 2);
  const pct = (px: number) => `${(px / scale) * 100}%`;
  const current = demoWidth === undefined ? undefined : rangeAt(all, demoWidth);
  const atReflow = all.filter((r) => r.min <= REFLOW_WIDTH);
  const example = shownName ?? "card";

  return (
    <div className={classes(previewPageStyles, styles)}>
      <style>{demoCss(widths[0]?.px)}</style>
      <PreviewToolbar>
        <label>
          Container
          <select value={shownName ?? ""} onChange={(e) => setName(e.target.value)}>
            {containers.names.length === 0 && <option value="">(none yet)</option>}
            {containers.names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </PreviewToolbar>
      <p className="summary">
        {widths.length} widths make {all.length} layouts. A container is never wider than the
        screen, so at 400% zoom ({REFLOW_WIDTH}px wide) a component only gets{" "}
        {atReflow.map((r, i) => (
          <span key={rangeName(r)}>
            {i > 0 ? (i === atReflow.length - 1 ? " and " : ", ") : ""}
            <strong>{rangeName(r)}</strong>
          </span>
        ))}
        : {atReflow.length === 1 ? "that layout" : "those layouts"} must work without scrolling
        sideways (WCAG 1.4.10).
      </p>

      <h2>
        Try it{" "}
        <InfoTip label="Try it">
          A real container running @container queries at your widths. Drag its bottom-right corner,
          or pick a width. The card inside goes side by side from {widths[0].name} ({widths[0].px}
          px).
        </InfoTip>
      </h2>
      <div className="sizes">
        <button
          type="button"
          className="reflow"
          onClick={() => setWidth(REFLOW_WIDTH)}
          title="A 1280px screen at 400% zoom"
        >
          {REFLOW_WIDTH}px (400% zoom)
        </button>
        {widths.map((w) => (
          <button key={w.name} type="button" onClick={() => setWidth(w.px)}>
            {w.name} ({w.px}px)
          </button>
        ))}
      </div>
      <div className="demo" ref={demo}>
        <div className="demo-head">
          <span className="mono">
            {demoWidth ?? "…"}px wide
            {current && (
              <>
                {" "}
                · <span className="active">{rangeName(current)}</span>
              </>
            )}
          </span>
          {current && <code>{containerCall(current, example)}</code>}
        </div>
        <div className="demo-card" data-demo-card="">
          <div className="demo-media" />
          <p>
            A card in the {example} container. Below {widths[0].px}px it stacks; from{" "}
            {widths[0].name} it goes side by side. Your components would do the same with{" "}
            <code>makeContainerQuery</code>.
          </p>
        </div>
      </div>

      <h2>
        Layouts{" "}
        <InfoTip label="Layouts">
          Container widths from 0 to {Math.round(scale)}px, to scale. Each layout starts at its
          width and runs to the next; the mark is the {REFLOW_WIDTH}px reflow width.
        </InfoTip>
      </h2>
      <div className="bar">
        {all.map((r, i) => {
          const end = r.max === undefined ? scale : r.max + 1;
          const style: CSSProperties = {
            width: pct(end - r.min),
            background: makeColor("primary", { opacity: SHADES[i % SHADES.length] })
          };
          const isCurrent = current === r;
          const body = (
            <>
              <strong>
                {r.from ? (
                  <ItemLink id={`container.widths.${r.from.name}`}>{r.from.name}</ItemLink>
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
              id={`container.widths.${r.from.name}`}
              className={classes("segment", { current: isCurrent })}
              style={style}
            >
              {body}
            </PreviewItem>
          ) : (
            <div key="below" className={classes("segment", { current: isCurrent })} style={style}>
              {body}
            </div>
          );
        })}
      </div>
      <div className="marks" aria-hidden="true">
        <span className="mark" style={{ left: pct(REFLOW_WIDTH) }}>
          {REFLOW_WIDTH}px: 400% zoom
        </span>
      </div>

      <h2>
        In code{" "}
        <InfoTip label="In code">
          The makeContainerQuery call for each layout of the {example} container, and the query it
          writes.
        </InfoTip>
      </h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Layout</th>
            <th scope="col">Widths</th>
            <th scope="col">makeContainerQuery</th>
          </tr>
        </thead>
        <tbody>
          {all.map((r) => (
            <tr key={r.from?.name ?? "below"}>
              <td>
                {r.from ? (
                  <ItemLink id={`container.widths.${r.from.name}`}>{r.from.name}</ItemLink>
                ) : (
                  rangeName(r)
                )}
              </td>
              <td className="mono">{rangeWidths(r)}</td>
              <td>
                <code>{containerCall(r, example)}</code>
                <span className="note mono">{containerQuery(r, example)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
