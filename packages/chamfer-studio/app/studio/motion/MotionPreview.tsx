import { useEffect, useState } from "react";

/**
 * The motion preview: every duration with every easing, played side by
 * side from the build's own variables (so themes show); each easing's
 * curve; a menu opening and closing the way an app would; and what
 * reduced motion does, simulated with the same 0.01ms the build writes.
 *
 * - WCAG 2.3.3 Animation from Interactions (AAA): motion set off by an
 *   interaction can be turned off. The build drops every duration under
 *   prefers-reduced-motion, so anything built from them complies.
 * - WCAG 2.2.2 Pause, Stop, Hide (A): anything that moves on its own for
 *   more than 5 seconds needs a way to pause it.
 */
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { previewPageStyles, PreviewToolbar } from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { useStudio } from "../studio.context";
import {
  bezierOf,
  curvePoints,
  durationCheck,
  durationTokens,
  easingCheck,
  easingTokens,
  REDUCED,
  type EasingToken
} from "./motion";

const DOT = 14;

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

  /* Durations down, easings across; each cell a dot on a track. */
  .grid {
    display: grid;
    gap: ${makeSpace(8)} ${makeSpace(16)};
    align-items: center;
  }

  .head {
    display: grid;
    gap: ${makeRem(2)};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("semi-bold")};

    .mono {
      font-weight: normal;
      opacity: 0.7;
    }
  }

  .track {
    position: relative;
    height: ${makeRem(DOT + 8)};
    border-radius: ${makeRem(DOT)};
    background: ${makeColor("neutral", { opacity: 0.08 })};
  }

  .dot {
    position: absolute;
    top: ${makeRem(4)};
    left: ${makeRem(4)};
    width: ${makeRem(DOT)};
    height: ${makeRem(DOT)};
    border-radius: 50%;
    background: ${makeColor("primary")};
  }

  .played .dot {
    left: calc(100% - ${makeRem(DOT + 4)});
  }

  .warn {
    color: ${makeColor("warning")};
  }

  /* Easing curves */
  .curves {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(16)};
  }

  .curve {
    display: grid;
    gap: ${makeSpace(4)};
    width: ${makeRem(160)};
    font-size: ${makeRem(12)};

    svg {
      width: 100%;
      height: auto;
      border: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
      border-radius: ${makeRem(6)};
    }
  }

  /* A menu, opening and closing */
  .demo {
    position: relative;
    height: ${makeRem(184)};
  }

  .menu {
    position: absolute;
    top: ${makeRem(44)};
    left: 0;
    display: grid;
    width: ${makeRem(200)};
    padding: ${makeSpace(4)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    background: white;
    box-shadow: 0 8px 24px ${makeColor("neutral", { opacity: 0.15 })};
    opacity: 0;
    transform: translateY(-8px) scale(0.97);
    transform-origin: top left;
    pointer-events: none;

    span {
      padding: ${makeSpace(8)};
      font-size: ${makeRem(13)};
    }
  }

  .open .menu {
    opacity: 1;
    transform: none;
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

  ul.notes {
    margin: 0;
    padding-left: ${makeSpace(16)};
    font-size: ${makeRem(13)};
    line-height: 1.5;

    li + li {
      margin-top: ${makeSpace(8)};
    }
  }
`;

/** The visitor's own setting, once the page is in a browser. */
function useSystemReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(query.matches);
    const onChange = () => setReduce(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduce;
}

/** An easing's curve, time across and progress up; room above and below for overshoot. */
function Curve({ easing }: { easing: EasingToken }) {
  const bezier = bezierOf(easing.value);
  const check = easingCheck(easing.value);
  return (
    <PreviewItem id={`motion.easing.${easing.name}`} className="curve">
      {bezier ? (
        <svg viewBox="-0.08 -0.2 1.16 1.4" role="img" aria-label={`${easing.name} curve`}>
          <rect x="0" y="0" width="1" height="1" fill={makeColor("neutral", { opacity: 0.04 })} />
          <path
            d={curvePoints(bezier)
              .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${1 - y}`)
              .join(" ")}
            fill="none"
            stroke={makeColor("primary")}
            strokeWidth="0.03"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg
          viewBox="-0.08 -0.2 1.16 1.4"
          role="img"
          aria-label={`${easing.name}: no curve to draw`}
        >
          <rect x="0" y="0" width="1" height="1" fill={makeColor("neutral", { opacity: 0.04 })} />
        </svg>
      )}
      <strong>
        <ItemLink id={`motion.easing.${easing.name}`}>{easing.name}</ItemLink>
      </strong>
      <span>{check.label}</span>
    </PreviewItem>
  );
}

export function MotionPreview() {
  const { css: rootCss, draft, theme } = useStudio();
  const [played, setPlayed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [simulate, setSimulate] = useState(false);
  const systemReduce = useSystemReducedMotion();
  if (!rootCss) return <p>Building…</p>;

  const prefix = draft.prefix ?? "";
  const durations = durationTokens(rootCss, prefix, theme);
  const easings = easingTokens(rootCss, prefix, theme);
  if (durations.length === 0 || easings.length === 0)
    return <p>Add a duration and an easing to see them move here.</p>;

  const reduced = simulate || systemReduce;
  // The same override the build writes under prefers-reduced-motion
  const reducedVars = Object.fromEntries(durations.map((d) => [d.cssVar, REDUCED]));
  const warnings = durations.filter((d) => durationCheck(d.name, d.ms, durations).status !== "ok");

  const middle = durations[Math.floor((durations.length - 1) / 2)];
  const enter = easings.find((e) => e.name === "enter") ?? easings[0];
  const exit = easings.find((e) => e.name === "exit") ?? enter;
  const menuEasing = menuOpen ? enter : exit;
  const menuTransition = ["opacity", "transform"]
    .map((p) => `${p} var(${middle.cssVar}) var(${menuEasing.cssVar})`)
    .join(", ");
  const example = easings[0].name;

  return (
    <div
      className={classes(previewPageStyles, styles)}
      style={simulate ? (reducedVars as React.CSSProperties) : undefined}
    >
      <PreviewToolbar>
        <ButtonRegular dxVariant="outlined" dxSize="dense" onClick={() => setPlayed((p) => !p)}>
          {played ? "Play back" : "Play"}
        </ButtonRegular>
        <label>
          <input
            type="checkbox"
            checked={simulate}
            onChange={(e) => setSimulate(e.target.checked)}
          />
          Reduced motion
        </label>
        <span>
          Your system: {systemReduce ? "reduce motion (the preview follows it)" : "no preference"}
        </span>
      </PreviewToolbar>

      <p className="summary">
        {durations.length} {durations.length === 1 ? "duration" : "durations"} × {easings.length}{" "}
        {easings.length === 1 ? "easing" : "easings"}.{" "}
        {reduced
          ? `Reduced motion is on: every duration is ${REDUCED}, so nothing moves.`
          : "Press Play to run them side by side."}
      </p>

      <h2>
        Durations × easings{" "}
        <InfoTip label="Durations × easings">
          Each duration down the side with each easing across the top, from the build&apos;s
          variables, so a theme&apos;s timing shows when you pick it. Watch for motion that feels
          like waiting; most UI transitions sit between 100 and 400ms.
        </InfoTip>
      </h2>
      <div
        className={classes("grid", { played })}
        style={{ gridTemplateColumns: `${makeRem(120)} repeat(${easings.length}, 1fr)` }}
      >
        <span />
        {easings.map((e) => (
          <span key={e.name} className="head">
            <ItemLink id={`motion.easing.${e.name}`}>{e.name}</ItemLink>
          </span>
        ))}
        {durations.map((d) => {
          const check = durationCheck(d.name, d.ms, durations);
          return (
            <PreviewItem
              key={d.name}
              id={`motion.duration.${d.name}`}
              style={{ display: "contents" }}
            >
              <span className="head">
                <ItemLink id={`motion.duration.${d.name}`}>{d.name}</ItemLink>
                <span className={classes("mono", { warn: check.status !== "ok" })}>{d.ms}ms</span>
              </span>
              {easings.map((e) => (
                <span key={e.name} className="track" title={`${d.name} × ${e.name}`}>
                  <span
                    className="dot"
                    style={{ transition: `left var(${d.cssVar}) var(${e.cssVar})` }}
                  />
                </span>
              ))}
            </PreviewItem>
          );
        })}
      </div>
      {warnings.length > 0 && (
        <ul className="notes" style={{ marginTop: makeSpace(16) }}>
          {warnings.map((d) => (
            <li key={d.name}>
              <ItemLink id={`motion.duration.${d.name}`}>{d.name}</ItemLink>:{" "}
              {durationCheck(d.name, d.ms, durations).label}
            </li>
          ))}
        </ul>
      )}

      <h2>
        Curves{" "}
        <InfoTip label="Curves">
          Time runs left to right, progress bottom to top. Curves that rise fast and settle (ease
          out) suit things arriving; ones that start slow (ease in) suit things leaving. A curve
          above the box overshoots.
        </InfoTip>
      </h2>
      <div className="curves">
        {easings.map((e) => (
          <Curve key={e.name} easing={e} />
        ))}
      </div>

      <h2>
        In use{" "}
        <InfoTip label="In use">
          A menu fading and scaling in with {middle.name}. It opens with {enter.name}
          {exit.name !== enter.name ? ` and closes with ${exit.name}` : ""}.
        </InfoTip>
      </h2>
      <p className="mono">
        {`transition: \${makeTransition(["opacity", "transform"], "${middle.name}", "${menuEasing.name}")};`}
      </p>
      <div className={classes("demo", { open: menuOpen })}>
        <ButtonRegular
          dxVariant="contained"
          dxSize="dense"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "Close menu" : "Open menu"}
        </ButtonRegular>
        <div className="menu" style={{ transition: menuTransition }} aria-hidden={!menuOpen}>
          <span>Profile</span>
          <span>Settings</span>
          <span>Sign out</span>
        </div>
      </div>

      <h2>
        In code{" "}
        <InfoTip label="In code">
          <code>makeTransition</code> writes the whole <code>transition</code> value; use{" "}
          <code>makeDuration</code> and <code>makeEasing</code> for animations, so they stop under
          reduced motion too.
        </InfoTip>
      </h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Duration</th>
            <th scope="col">ms</th>
            <th scope="col">makeTransition</th>
          </tr>
        </thead>
        <tbody>
          {durations.map((d) => (
            <tr key={d.name}>
              <td>
                <ItemLink id={`motion.duration.${d.name}`}>{d.name}</ItemLink>
              </td>
              <td className="mono">{d.ms}</td>
              <td>
                <code>{`transition: \${makeTransition("opacity", "${d.name}", "${example}")}`}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>
        Keep in mind{" "}
        <InfoTip label="Keep in mind">
          What the tokens handle for you, and what they can&apos;t.
        </InfoTip>
      </h2>
      <ul className="notes">
        <li>
          <strong>Reduced motion is handled (WCAG 2.3.3, AAA).</strong> When someone asks their
          system for less motion, every duration becomes {REDUCED}, so transitions and animations
          built from them finish at once. It&apos;s {REDUCED} rather than 0 because a 0s transition
          never fires <code>transitionend</code>, and code waiting for it would hang.
        </li>
        <li>
          <strong>Write durations through the tokens.</strong> A hard-coded{" "}
          <code>transition: transform 300ms</code> or a JavaScript animation (Web Animations, a
          scroll effect) won&apos;t see the setting. Check{" "}
          <code>matchMedia(&quot;(prefers-reduced-motion: reduce)&quot;)</code> there yourself.
        </li>
        <li>
          <strong>Anything that moves on its own needs a pause (WCAG 2.2.2, A).</strong> A carousel,
          marquee or looping animation that runs more than 5 seconds needs a way to pause, stop or
          hide it, whatever its duration.
        </li>
        <li>
          <strong>Big movement is what makes people sick.</strong> Parallax, zooms and things
          sliding across the screen trigger vestibular disorders; fades and small shifts rarely do.
          Keep large movement for when it explains something.
        </li>
      </ul>
    </div>
  );
}
