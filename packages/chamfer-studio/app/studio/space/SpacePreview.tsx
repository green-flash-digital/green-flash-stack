/**
 * The space & size preview: every size at its real size as a target people
 * tap or click (WCAG 2.5.8 / 2.5.5), with what an undersized one needs around
 * it; then every space step on a ruler over the grid.
 *
 * Shapes are sized with the build's own variables, so what you see is what
 * `makeSize` and `makeSpace` give your app.
 */
import { Fragment, type CSSProperties } from "react";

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
  baseOf,
  gradeTarget,
  onGrid,
  sizeTokens,
  spaceSteps,
  TARGET_AA,
  TARGET_AAA,
  type PxToken
} from "./space";

const styles = css`
  background: white;
  color: ${makeColor("neutral-dark")};
  padding-top: ${makeSpace(32)};

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(4)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  .hint {
    margin: 0 0 ${makeSpace(16)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  code,
  .mono {
    font-family: ${makeFontFamily("mono")};
    font-size: 0.95em;
  }

  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeRem(2)};

    span {
      padding: ${makeRem(1)} ${makeRem(5)};
      border-radius: ${makeRem(4)};
      font-weight: ${makeFontWeight("bold")};
      font-size: ${makeRem(10)};
    }

    .pass {
      background: ${makeColor("success-100")};
      color: ${makeColor("success-900")};
    }

    .fail {
      background: ${makeColor("danger", { opacity: 0.15 })};
      color: ${makeColor("danger")};
      text-decoration: line-through;
    }
  }

  .targets {
    display: grid;
    gap: ${makeSpace(16)};
  }

  .target {
    display: grid;
    grid-template-columns: ${makeRem(160)} ${makeRem(120)} 1fr;
    gap: ${makeSpace(24)};
    align-items: center;
    padding: ${makeSpace(16)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};

    &.under {
      border-color: ${makeColor("danger", { opacity: 0.5 })};
    }
  }

  .target-name {
    display: grid;
    gap: ${makeSpace(4)};
    font-size: ${makeRem(12)};

    strong {
      font-family: ${makeFontFamily("mono")};
      font-size: ${makeRem(14)};
    }
  }

  /* The target and the 24px / 44px guides, all centered on one point. */
  .stage {
    position: relative;
    display: grid;
    place-items: center;
    width: ${makeRem(120)};
    height: ${makeRem(120)};

    & > * {
      grid-area: 1 / 1;
    }
  }

  .box {
    background: ${makeColor("primary", { opacity: 0.85 })};
    border-radius: ${makeRem(4)};
  }

  .guide {
    border: 1px dashed;
    border-radius: ${makeRem(2)};
    pointer-events: none;

    &.aa {
      border-color: ${makeColor("warning")};
    }

    &.aaa {
      border-color: ${makeColor("success-600")};
    }
  }

  .note {
    margin: 0;
    font-size: ${makeRem(13)};
    line-height: 1.5;
  }

  /* Two undersized targets with the gap they need, and their 24px circles. */
  .pair {
    display: flex;
    align-items: center;
    margin-top: ${makeSpace(8)};
  }

  .pair-target {
    position: relative;
    display: grid;
    place-items: center;

    &::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 50%;
      width: ${TARGET_AA}px;
      height: ${TARGET_AA}px;
      transform: translate(-50%, -50%);
      border: 1px dashed ${makeColor("warning")};
      border-radius: 50%;
    }
  }

  /* In a heading's info popover: one entry per line. */
  .legend {
    display: grid;
    gap: ${makeSpace(4)};
    margin-top: ${makeSpace(8)};
    font-size: ${makeRem(12)};

    span:not(.note)::before {
      content: "";
      display: inline-block;
      width: ${makeRem(10)};
      height: ${makeRem(10)};
      margin-right: ${makeSpace(4)};
      border: 1px dashed var(--swatch);
      vertical-align: -1px;
    }
  }

  .ruler {
    display: grid;
    grid-template-columns: ${makeRem(56)} max-content 1fr;
    gap: ${makeSpace(8)} ${makeSpace(12)};
    align-items: center;
    padding: ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    font-size: ${makeRem(12)};
  }

  .track {
    height: ${makeRem(20)};
    background-image: repeating-linear-gradient(
      to right,
      ${makeColor("neutral", { opacity: 0.25 })} 0 1px,
      transparent 1px var(--grid)
    );
  }

  .bar {
    height: 100%;
    background: ${makeColor("primary", { opacity: 0.7 })};

    &.off {
      background: ${makeColor("danger", { opacity: 0.7 })};
    }
  }

  .off-label {
    color: ${makeColor("danger")};
  }
`;

function Badge({ label, pass, title }: { label: string; pass: boolean; title: string }) {
  return (
    <span className={pass ? "pass" : "fail"} title={title}>
      {label}
    </span>
  );
}

function Target({
  size,
  steps,
  grid,
  fontSize
}: {
  size: PxToken;
  steps: number[];
  grid: number;
  fontSize: number;
}) {
  const grade = gradeTarget(size.px, steps);
  const square = { width: `var(${size.pxVar})`, height: `var(${size.pxVar})` };
  return (
    <PreviewItem id={`size.${size.name}`} className={classes("target", { under: !grade.aa })}>
      <div className="target-name">
        <strong>
          <ItemLink id={`size.${size.name}`}>{size.name}</ItemLink>
        </strong>
        <span className="mono">
          {size.px}px · {size.px / fontSize}rem
        </span>
        <span className="badges">
          <Badge
            label="AA 24px"
            pass={grade.aa}
            title="WCAG 2.5.8 Target Size (Minimum): 24×24px"
          />
          <Badge
            label="AAA 44px"
            pass={grade.aaa}
            title="WCAG 2.5.5 Target Size (Enhanced): 44×44px"
          />
          <Badge
            label="Grid"
            pass={onGrid(size.px, grid)}
            title={`A multiple of the ${grid}px grid`}
          />
        </span>
      </div>
      <div className="stage">
        <span className="guide aaa" style={{ width: TARGET_AAA, height: TARGET_AAA }} />
        <span className="guide aa" style={{ width: TARGET_AA, height: TARGET_AA }} />
        <span className="box" style={square} />
      </div>
      <div>
        {grade.aaa && (
          <p className="note">Comfortable to tap or click at {size.px}px, even on touch screens.</p>
        )}
        {grade.aa && !grade.aaa && (
          <p className="note">
            Meets the 24px minimum. For something people tap on touch screens, {TARGET_AAA}px is the
            size to aim for.
          </p>
        )}
        {grade.spacing && (
          <>
            <p className="note">
              Under {TARGET_AA}px. If people tap or click it, targets side by side need{" "}
              <strong>{grade.spacing.needed}px</strong> between them, so their 24px circles
              don&apos;t overlap.{" "}
              {grade.spacing.step !== undefined ? (
                <>
                  Your smallest space step that gives it is{" "}
                  <code>makeSpace({grade.spacing.step})</code>.
                </>
              ) : (
                <>None of your space steps is that big.</>
              )}{" "}
              If it isn&apos;t a target (an icon inside a button), ignore this.
            </p>
            {grade.spacing.step !== undefined && (
              <div className="pair" aria-hidden>
                <span className="pair-target">
                  <span className="box" style={square} />
                </span>
                <span style={{ width: grade.spacing.step }} />
                <span className="pair-target">
                  <span className="box" style={square} />
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </PreviewItem>
  );
}

/** Sizes as targets people tap or click: the Sizes section's preview. */
export function SizesPreview() {
  const { css: rootCss, draft, theme } = useStudio();
  const prefix = draft.prefix ?? "";
  const { grid, fontSize } = baseOf(draft, theme);
  const stepPx = spaceSteps(rootCss, prefix, theme).map((s) => s.px);
  const sizes = sizeTokens(rootCss, prefix, theme);

  if (!rootCss) return <p>Building…</p>;
  const grades = sizes.map((s) => gradeTarget(s.px, stepPx));

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary">
        {sizes.length === 0
          ? "No sizes yet."
          : `${grades.filter((g) => g.aa).length} of ${sizes.length} sizes meet the ${TARGET_AA}px target minimum (AA), ${grades.filter((g) => g.aaa).length} meet ${TARGET_AAA}px (AAA).`}{" "}
        Sizes are written in rem too, so they grow with the browser&apos;s text size (WCAG 1.4.4).
      </p>

      <h2>
        Sizes as targets{" "}
        <InfoTip label="Sizes as targets">
          Each size at its real size, against the {TARGET_AA}px minimum (WCAG 2.5.8, AA) and the{" "}
          {TARGET_AAA}px enhanced target (2.5.5, AAA).
          <span className="legend">
            <span style={{ "--swatch": makeColor("warning") } as CSSProperties}>
              {TARGET_AA}px minimum (AA)
            </span>
            <span style={{ "--swatch": makeColor("success-600") } as CSSProperties}>
              {TARGET_AAA}px enhanced (AAA)
            </span>
          </span>
        </InfoTip>
      </h2>
      {sizes.length > 0 ? (
        <div className="targets">
          {sizes.map((size) => (
            <Target key={size.name} size={size} steps={stepPx} grid={grid} fontSize={fontSize} />
          ))}
        </div>
      ) : (
        <p className="hint">Add a size (a button or input height) to see it here.</p>
      )}
    </div>
  );
}

/** Space steps on a ruler over the grid: the Space section's preview. */
export function SpacePreview() {
  const { css: rootCss, draft, theme } = useStudio();
  const prefix = draft.prefix ?? "";
  const { grid } = baseOf(draft, theme);
  const steps = spaceSteps(rootCss, prefix, theme);
  const stepPx = steps.map((s) => s.px);

  if (!rootCss) return <p>Building…</p>;

  const offGrid = steps.filter((s) => !onGrid(s.px, grid)).length;
  const largest = Math.max(...stepPx, 1);
  // Real size is too small to read; scale the ruler up, by a whole number.
  const scale = Math.min(12, Math.max(1, Math.floor(480 / largest)));

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary">
        {steps.length} space steps,{" "}
        {offGrid === 0 ? `all on the ${grid}px grid` : `${offGrid} off the ${grid}px grid`}, written
        in rem too, so they grow with the browser&apos;s text size (WCAG 1.4.4).
      </p>

      <h2>
        Space steps{" "}
        <InfoTip label="Space steps">
          Each step over the {grid}px grid{scale > 1 ? `, shown ×${scale}` : ""}. Off-grid steps are
          red.
        </InfoTip>
      </h2>
      <div className="ruler" style={{ "--grid": `${grid * scale}px` } as CSSProperties}>
        {steps.map((step) => {
          const on = onGrid(step.px, grid);
          return (
            <Fragment key={step.name}>
              <span className="mono">{step.px}px</span>
              <span className={classes("mono", { "off-label": !on })}>
                makeSpace({step.name}){on ? "" : " · off grid"}
              </span>
              <div className="track" style={{ width: `${largest * scale}px`, maxWidth: "100%" }}>
                <div
                  className={classes("bar", { off: !on })}
                  style={{ width: `calc(var(${step.pxVar}) * ${scale})` }}
                />
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
