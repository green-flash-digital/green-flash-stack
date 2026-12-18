import { useId, type CSSProperties, type MouseEvent } from "react";

import { css } from "@linaria/core";

import type { Diagram, DiagramEdge, DiagramPart, Tone } from "#domain/manifesto";
import {
  makeFocusRing,
  makeFontFamily,
  makeFontWeight,
  makeSemanticColor,
  makeTransition
} from "#tokens";

export type LayerDiagramProps = {
  diagram: Diagram;
  /** Part ids to highlight. Empty highlights nothing and dims nothing. */
  activeIds: ReadonlySet<string>;
  /** Called with the section a part belongs to. */
  onSelect: (sectionId: string) => void;
  /** What the picture shows, for screen readers. */
  label: string;
};

type State = "idle" | "active" | "dim";

const NETWORK = makeSemanticColor("network");
const SURFACE = makeSemanticColor("surface");

const svgCSS = css`
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;

  text {
    fill: ${makeSemanticColor("text")};
  }
  .mono {
    font-family: ${makeFontFamily("mono")};
    font-weight: ${makeFontWeight("medium")};
  }
  .sans {
    font-family: ${makeFontFamily("sans")};
  }

  .part,
  .edge,
  .tick {
    transition: ${makeTransition(["opacity"], "base", "standard")};
  }
  /* Dimmed parts fade their shapes, not their words: the labels drop to the
     muted text color, which still reads at AA contrast. */
  .edge[data-state="dim"],
  .tick[data-state="dim"],
  .part[data-state="dim"] a > :not(text) {
    opacity: 0.3;
  }
  .part[data-state="dim"] text {
    fill: ${makeSemanticColor("text-muted")};
  }

  /* Layers, the rail and chips: tinted with their layer's color. */
  .part rect {
    fill: color-mix(in oklab, var(--c) 12%, ${SURFACE});
    stroke: color-mix(in oklab, var(--c) 55%, ${SURFACE});
    stroke-width: 1.5;
    transition: ${makeTransition(["fill", "stroke"], "base", "standard")};
  }
  .part[data-kind="chip"] rect {
    fill: color-mix(in oklab, var(--c) 18%, ${SURFACE});
    stroke: color-mix(in oklab, var(--c) 35%, ${SURFACE});
    stroke-width: 1;
  }
  .part[data-dashed] rect {
    stroke: var(--c);
    stroke-dasharray: 4 3;
    stroke-width: 1.5;
  }
  .part[data-online] rect {
    stroke: ${NETWORK};
    stroke-width: 1.75;
  }
  .part[data-kind="external"] rect {
    fill: color-mix(in oklab, ${NETWORK} 6%, ${SURFACE});
    stroke: color-mix(in oklab, ${NETWORK} 45%, ${SURFACE});
    stroke-dasharray: 5 4;
  }
  .part .label {
    fill: color-mix(in oklab, var(--c) 60%, ${makeSemanticColor("text")});
  }
  .part[data-kind="chip"] .label,
  .part[data-kind="external"] .label {
    fill: ${makeSemanticColor("text")};
  }
  .part .detail {
    fill: ${makeSemanticColor("text-muted")};
  }
  .part[data-state="active"] rect {
    fill: color-mix(in oklab, var(--c) 24%, ${SURFACE});
    stroke: var(--c);
    stroke-width: 2;
  }
  .part[data-state="active"] .glow {
    opacity: 1;
  }
  .glow {
    fill: none !important;
    stroke: var(--c) !important;
    stroke-width: 6 !important;
    opacity: 0;
    filter: blur(8px);
  }
  .part[data-online] .glow {
    stroke: ${NETWORK} !important;
  }
  .dots {
    stroke: none !important;
  }

  a {
    cursor: pointer;
    outline: none;
  }
  a:hover rect:not(.glow, .dots) {
    stroke: var(--c);
  }
  a:focus-visible rect:not(.glow, .dots) {
    ${makeFocusRing()};
  }

  .tick line {
    stroke: color-mix(in oklab, ${makeSemanticColor("layer-shared")} 55%, transparent);
    stroke-width: 1.5;
  }
  .tick circle {
    fill: ${makeSemanticColor("layer-shared")};
  }

  .edge path {
    fill: none;
    stroke: ${makeSemanticColor("border-strong")};
    stroke-width: 1.5;
  }
  .edge[data-kind="network"] path {
    stroke: ${NETWORK};
    stroke-dasharray: 5 4;
    opacity: 0.85;
  }
  .edge[data-state="active"] path {
    stroke: ${makeSemanticColor("text")};
  }
  .edge[data-kind="network"][data-state="active"] path {
    stroke: ${NETWORK};
    opacity: 1;
    stroke-width: 2;
  }
  .arrow {
    fill: ${makeSemanticColor("border-strong")};
  }
  .arrow-active {
    fill: ${makeSemanticColor("text")};
  }
  .arrow-network {
    fill: ${NETWORK};
  }

  .zone {
    fill: color-mix(in oklab, ${NETWORK} 4%, transparent);
    stroke: color-mix(in oklab, ${NETWORK} 25%, transparent);
    stroke-width: 1.5;
  }
  .boundary {
    stroke: ${NETWORK};
    stroke-dasharray: 2 5;
    stroke-width: 1.5;
    opacity: 0.55;
  }
  .zone-label {
    font-size: 12px;
    fill: ${makeSemanticColor("text-muted")};
  }
  .zone-label.network {
    fill: ${NETWORK};
  }
`;

const toneVars = (tone: Tone): CSSProperties =>
  ({
    "--c": tone === "external" ? NETWORK : makeSemanticColor(`layer-${tone}`)
  }) as CSSProperties;

/** Edges with two points that leave the app are drawn as an S-curve; the rest are polylines. */
function edgePath({ kind, points }: DiagramEdge) {
  const [first, ...rest] = points;
  if (!first) return "";
  if (kind === "network" && rest.length === 1) {
    const [[x0, y0], [x1, y1]] = [first, rest[0]!];
    const dx = (x1 - x0) * 0.55;
    return `M${x0} ${y0} C${x0 + dx} ${y0} ${x1 - dx} ${y1} ${x1} ${y1}`;
  }
  return `M${first[0]} ${first[1]} ` + rest.map(([x, y]) => `L${x} ${y}`).join(" ");
}

function PartShape({ part, dotsId }: { part: DiagramPart; dotsId: string }) {
  const { box, kind, label, detail } = part;
  const rx = kind === "chip" ? 8 : 12;
  const rect = <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={rx} />;
  const glow = <rect className="glow" x={box.x} y={box.y} width={box.w} height={box.h} rx={rx} />;

  if (kind === "rail") {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return (
      <>
        {glow}
        {rect}
        <rect
          className="dots"
          fill={`url(#${dotsId})`}
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          rx={rx}
        />
        <text
          className="label mono"
          fontSize={13}
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(-90 ${cx} ${cy})`}
        >
          {label}
          {detail && <tspan className="detail sans" fontSize={13}>{`  ·  ${detail}`}</tspan>}
        </text>
      </>
    );
  }

  if (kind === "chip") {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return (
      <>
        {glow}
        {rect}
        <text
          className="label mono"
          fontSize={13}
          x={cx}
          y={detail ? cy - 6 : cy}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
        {detail && (
          <text
            className="detail sans"
            fontSize={11.5}
            x={cx}
            y={cy + 11}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {detail}
          </text>
        )}
      </>
    );
  }

  // Layers with chips put their text at the top; the rest center it.
  const top = box.h > 64;
  const labelY = top ? box.y + 22 : box.y + box.h / 2 - (detail ? 8 : 0);
  return (
    <>
      {glow}
      {rect}
      <text
        className="label mono"
        fontSize={14}
        x={box.x + 14}
        y={labelY}
        dominantBaseline="central"
      >
        {label}
      </text>
      {detail && (
        <text
          className="detail sans"
          fontSize={13}
          x={box.x + 14}
          y={labelY + 18}
          dominantBaseline="central"
        >
          {detail}
        </text>
      )}
    </>
  );
}

/**
 * The front end as layers, the parts inside them, and the line where the
 * app ends and the network begins. Parts light up for the section being
 * read, and clicking one jumps to its section.
 */
export function LayerDiagram({ diagram, activeIds, onSelect, label }: LayerDiagramProps) {
  const id = useId();
  const { boundary } = diagram;
  const hasActive = activeIds.size > 0;
  const stateOf = (partId: string): State =>
    !hasActive ? "idle" : activeIds.has(partId) ? "active" : "dim";

  const select = (sectionId: string) => (event: MouseEvent) => {
    event.preventDefault();
    onSelect(sectionId);
  };

  const rail = diagram.parts.find((p) => p.kind === "rail");
  const layers = diagram.parts.filter((p) => p.kind === "layer");
  // Layers draw first, so the chips inside them sit on top.
  const order = { rail: 0, layer: 1, external: 1, chip: 2 } as const;
  const parts = [...diagram.parts].sort((a, b) => order[a.kind] - order[b.kind]);

  return (
    <svg
      className={svgCSS}
      viewBox={`0 0 ${diagram.width} ${diagram.height}`}
      role="group"
      aria-label={label}
    >
      <defs>
        <pattern id={`${id}-dots`} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill={makeSemanticColor("layer-shared")} opacity="0.3" />
        </pattern>
        {(["arrow", "arrow-active", "arrow-network"] as const).map((kind) => (
          <marker
            key={kind}
            id={`${id}-${kind}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path className={kind} d="M0 0 L10 5 L0 10 z" />
          </marker>
        ))}
      </defs>

      <rect
        className="zone"
        x={boundary.zone.x}
        y={boundary.zone.y}
        width={boundary.zone.w}
        height={boundary.zone.h}
        rx={18}
      />
      <text className="zone-label network sans" x={boundary.zone.x + 14} y={boundary.zone.y + 22}>
        {boundary.zone.label}
      </text>
      <line className="boundary" x1={boundary.x} y1={4} x2={boundary.x} y2={diagram.height} />
      <text className="zone-label sans" x={boundary.x - 10} y={12} textAnchor="end">
        {boundary.insideLabel}
      </text>
      <text className="zone-label network sans" x={boundary.x + 10} y={12}>
        {boundary.outsideLabel}
      </text>

      {rail &&
        layers.map((layer) => {
          const y = layer.box.y + layer.box.h / 2;
          const x0 = rail.box.x + rail.box.w;
          return (
            <g key={layer.id} className="tick" data-state={stateOf(rail.id)}>
              <line x1={x0} y1={y} x2={layer.box.x} y2={y} />
              <circle cx={x0} cy={y} r={3.5} />
            </g>
          );
        })}

      {parts.map((part) => (
        <g
          key={part.id}
          className="part"
          data-kind={part.kind}
          data-state={stateOf(part.id)}
          data-online={part.online || undefined}
          data-dashed={part.dashed || undefined}
          style={toneVars(part.tone)}
        >
          <a
            href={`#${part.sectionId}`}
            onClick={select(part.sectionId)}
            aria-label={part.detail ? `${part.label}: ${part.detail}` : part.label}
          >
            <PartShape part={part} dotsId={`${id}-dots`} />
          </a>
        </g>
      ))}

      {diagram.edges.map((edge) => {
        const state: State = !hasActive
          ? "idle"
          : activeIds.has(edge.from) && activeIds.has(edge.to)
            ? "active"
            : "dim";
        const marker =
          edge.kind === "network" ? "arrow-network" : state === "active" ? "arrow-active" : "arrow";
        return (
          <g
            key={`${edge.from}-${edge.to}`}
            className="edge"
            data-kind={edge.kind}
            data-state={state}
          >
            <path d={edgePath(edge)} markerEnd={`url(#${id}-${marker})`} />
          </g>
        );
      })}
    </svg>
  );
}
