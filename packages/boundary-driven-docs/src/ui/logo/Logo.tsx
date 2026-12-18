import { makeSemanticColor } from "#tokens";

export type LogoProps = {
  /** Width and height in px. */
  size?: number;
  /** An accessible name. Without one the mark is decorative (next to the name in text). */
  title?: string;
};

/** The three cores, in the first three layers' colors. */
const RINGS = [
  { cx: 32, cy: 11, tone: "layer-routes" },
  { cx: 11, cy: 49, tone: "layer-features" },
  { cx: 53, cy: 49, tone: "layer-domain" }
] as const;

/** The dotted paths between them, stopped short of each ring. */
const PATHS = [
  [26, 21.9, 17, 38.1],
  [23.5, 49, 40.5, 49],
  [47, 38.1, 38, 21.9]
] as const;

/**
 * The Boundary-Driven Architecture mark: three boundaries, each a ring around
 * its core, joined by dotted paths. public/favicon.svg is the same drawing
 * with fixed colors.
 */
export function Logo({ size = 28, title }: LogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g
        stroke={makeSemanticColor("text-muted")}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="0.1 5.5"
      >
        {PATHS.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      {RINGS.map(({ cx, cy, tone }) => (
        <g key={tone} fill={makeSemanticColor(tone)} stroke={makeSemanticColor(tone)}>
          <circle cx={cx} cy={cy} r={6.75} fill="none" strokeWidth={3.5} />
          <circle cx={cx} cy={cy} r={3} stroke="none" />
        </g>
      ))}
    </svg>
  );
}
