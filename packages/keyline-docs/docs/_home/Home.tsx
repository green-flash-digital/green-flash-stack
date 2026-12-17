/**
 * The home page's pieces, used from index.doc.mdx. Styled with keyline's own
 * utils, from @documints/tokens (a design system built with keyline), so the
 * page matches the docs around it.
 *
 * Code samples stay in the MDX as fenced code blocks, so documints highlights
 * them at build time; these components only lay them out.
 */
import { Children, isValidElement, useId, useState, type ReactNode } from "react";
import { Link } from "react-router";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeLayout,
  makeRem,
  makeResponsive,
  makeSpace
} from "@documints/tokens";
import { css } from "@linaria/core";

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

// ---- page ---------------------------------------------------------------------

const pageStyles = css`
  max-width: ${makeLayout("max-width")};
  margin: 0 auto;
  padding: 0 ${makeSpace(24)};
  font-family: ${makeFontFamily("sans")};

  /* MDX wraps loose text in <p>; the sections below set their own spacing. */
  & > p:empty {
    display: none;
  }
`;

export function Page({ children }: { children: ReactNode }) {
  return <div className={pageStyles}>{children}</div>;
}

// ---- bands: full-width backgrounds that set the sections apart ----------------

/*
 * A border-image with a 100vmax outset paints the band's background out to the
 * edges of the window while its content stays in the page column. Unlike a
 * 100vw width, an outset is ink overflow only, so it never adds a sideways
 * scrollbar. The painted area is the band plus 100vmax on each side, so a
 * gradient's percentages span far past the window: glows are placed from the
 * center (50%) in vw instead. Each image is one gradient; the hero and dark
 * bands add their second and third glows on ::before and ::after.
 */
const bandStyles = css`
  position: relative;
  isolation: isolate;
  padding-block: ${makeRem(64)};

  ${makeResponsive({ from: "tablet" })} {
    padding-block: ${makeRem(96)};
  }

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }

  &.hero {
    padding-block: ${makeRem(48)} ${makeRem(64)};
    border-image: radial-gradient(
        40vw 80% at calc(50% - 30vw) 0%,
        ${makeColor("primary", { opacity: 0.16 })},
        transparent 70%
      )
      fill 0 / 0 / 0 100vmax;

    &::before {
      border-image: radial-gradient(
          35vw 70% at calc(50% + 32vw) 20%,
          ${makeColor("secondary", { opacity: 0.12 })},
          transparent 70%
        )
        fill 0 / 0 / 0 100vmax;
    }

    /* A hairline under the hero, the width of the page column. */
    &::after {
      content: "";
      position: absolute;
      inset: auto 0 0;
      height: 1px;
      pointer-events: none;
      background: ${makeColor("neutral-100")};
    }

    ${makeResponsive({ from: "tablet" })} {
      padding-block: ${makeRem(80)} ${makeRem(56)};
    }
  }

  /* The band right after the hero starts closer, under the hairline. */
  &.hero + & {
    padding-top: ${makeRem(48)};

    ${makeResponsive({ from: "tablet" })} {
      padding-top: ${makeRem(56)};
    }
  }

  &.tint {
    border-image: linear-gradient(
        ${makeColor("neutral-100")} 1px,
        ${makeColor("neutral-100", { opacity: 0.4 })} 1px,
        ${makeColor("neutral-100", { opacity: 0.4 })} calc(100% - 1px),
        ${makeColor("neutral-100")} calc(100% - 1px)
      )
      fill 0 / 0 / 0 100vmax;
  }

  &.brand {
    border-image: linear-gradient(
        90deg,
        ${makeColor("primary", { opacity: 0.1 })} calc(50% - 50vw),
        ${makeColor("secondary", { opacity: 0.1 })} calc(50% + 50vw)
      )
      fill 0 / 0 / 0 100vmax;
  }

  &.dark {
    border-image: linear-gradient(${makeColor("neutral-900")}, ${makeColor("neutral-900")}) fill 0 /
      0 / 0 100vmax;

    &::before {
      border-image: radial-gradient(
          35vw 90% at calc(50% - 30vw) 0%,
          ${makeColor("primary", { opacity: 0.35 })},
          transparent 70%
        )
        fill 0 / 0 / 0 100vmax;
    }

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      border-image: radial-gradient(
          30vw 80% at calc(50% + 32vw) 100%,
          ${makeColor("secondary", { opacity: 0.3 })},
          transparent 70%
        )
        fill 0 / 0 / 0 100vmax;
    }
  }
`;

export type BandTone = "hero" | "plain" | "tint" | "brand" | "dark";

/** A full-width stripe behind one or more sections. */
export function Band({ tone = "plain", children }: { tone?: BandTone; children: ReactNode }) {
  return <div className={cx(bandStyles, tone)}>{children}</div>;
}

// ---- hero -----------------------------------------------------------------------

const heroStyles = css`
  display: grid;
  gap: ${makeRem(48)};
  align-items: center;
  margin-bottom: ${makeRem(64)};

  /* Grid items default to min-width: auto, so a long code line would widen
     the page instead of scrolling inside its block. */
  & > * {
    min-width: 0;
  }

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: 1fr 1fr;
  }

  .eyebrow {
    display: inline-block;
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-800")};
    background: ${makeColor("primary", { opacity: 0.12 })};
    border: 1px solid ${makeColor("primary", { opacity: 0.25 })};
    border-radius: 999px;
    padding: ${makeSpace(4)} ${makeSpace(12)};
    font-size: ${makeRem(14)};
    margin: 0 0 ${makeSpace(20)};
  }

  h1 {
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(40)};
    line-height: 1.08;
    letter-spacing: -0.025em;
    margin: 0 0 ${makeSpace(20)};

    ${makeResponsive({ from: "tablet" })} {
      font-size: ${makeRem(56)};
    }

    em {
      font-style: normal;
      background: linear-gradient(
        90deg,
        ${makeColor("primary-600")},
        ${makeColor("secondary-600")}
      );
      background-clip: text;
      color: transparent;
    }
  }

  .lede {
    font-size: ${makeRem(20)};
    line-height: 1.6;
    color: ${makeColor("neutral-700")};
    margin: 0 0 ${makeSpace(32)};
  }

  .install {
    display: inline-flex;
    align-items: center;
    gap: ${makeSpace(12)};
    margin-top: ${makeSpace(24)};
    padding: ${makeSpace(8)} ${makeSpace(16)};
    border-radius: ${makeRem(8)};
    background: ${makeColor("neutral-900")};
    color: ${makeColor("neutral-50")};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(15)};

    &::before {
      content: "$";
      color: ${makeColor("primary-300")};
    }
  }
`;

const ctaStyles = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${makeSpace(12)};

  a {
    display: inline-flex;
    align-items: center;
    padding: ${makeSpace(12)} ${makeSpace(20)};
    border-radius: ${makeRem(8)};
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(16)};
    text-decoration: none;
    border: 1px solid ${makeColor("neutral-300")};
    color: ${makeColor("neutral-900")};
    transition:
      border-color 120ms ease,
      background 120ms ease;

    &:hover {
      border-color: ${makeColor("primary", { opacity: 0.5 })};
    }
  }

  a.primary {
    background: ${makeColor("primary-700")};
    border-color: ${makeColor("primary-700")};
    color: white;

    &:hover {
      background: ${makeColor("primary-800")};
    }
  }
`;

export type HeroLink = { to: string; label: string; primary?: boolean; external?: boolean };

export function Hero({
  eyebrow,
  title,
  highlight,
  file,
  lede,
  links,
  install,
  children
}: {
  eyebrow: string;
  title: string;
  /** Words at the end of the title to draw in the brand gradient. */
  highlight?: string;
  lede: string;
  links: HeroLink[];
  install: string;
  /** The file name shown on the code window. */
  file: string;
  /** The code sample beside the text: a fenced code block in the MDX. */
  children: ReactNode;
}) {
  return (
    <section className={heroStyles}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>
          {title}
          {highlight && (
            <>
              {" "}
              <em>{highlight}</em>
            </>
          )}
        </h1>
        <p className="lede">{lede}</p>
        <div className={ctaStyles}>
          {links.map((link) =>
            link.external ? (
              <a
                key={link.to}
                href={link.to}
                target="_blank"
                rel="noreferrer"
                className={cx(link.primary && "primary")}
              >
                {link.label}
              </a>
            ) : (
              <Link key={link.to} to={link.to} className={cx(link.primary && "primary")}>
                {link.label}
              </Link>
            )
          )}
        </div>
        <code className="install">{install}</code>
      </div>
      <Window file={file}>{children}</Window>
    </section>
  );
}

// ---- sections -------------------------------------------------------------------

const sectionStyles = css`
  .kicker {
    margin: 0 0 ${makeSpace(8)};
    font-size: ${makeRem(14)};
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-700")};
  }

  h2 {
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(32)};
    line-height: 1.15;
    letter-spacing: -0.02em;
    margin: 0 0 ${makeSpace(12)};
  }

  .intro {
    font-size: ${makeRem(18)};
    line-height: 1.6;
    color: ${makeColor("neutral-700")};
    max-width: ${makeRem(720)};
    margin: 0 0 ${makeSpace(32)};

    a {
      color: ${makeColor("primary-700")};
    }
  }
`;

export function Section({
  kicker,
  title,
  intro,
  children
}: {
  kicker?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={sectionStyles}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h2>{title}</h2>
      {intro && <p className="intro">{intro}</p>}
      {children}
    </section>
  );
}

// ---- library tabs -------------------------------------------------------------

const tabsStyles = css`
  display: grid;
  gap: ${makeSpace(16)};

  & > * {
    min-width: 0;
  }

  [role="tablist"] {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(4)};
    padding: ${makeSpace(4)};
    border: 1px solid ${makeColor("neutral-200")};
    border-radius: ${makeRem(10)};
    width: fit-content;
  }

  [role="tab"] {
    padding: ${makeSpace(8)} ${makeSpace(16)};
    border: none;
    border-radius: ${makeRem(6)};
    background: none;
    font: inherit;
    font-size: ${makeRem(15)};
    font-weight: ${makeFontWeight("medium")};
    color: ${makeColor("neutral-600")};
    cursor: pointer;
    transition:
      background 120ms ease,
      color 120ms ease;

    &:hover {
      color: ${makeColor("neutral-900")};
    }

    &[aria-selected="true"] {
      background: ${makeColor("primary", { opacity: 0.12 })};
      color: ${makeColor("primary-800")};
      font-weight: ${makeFontWeight("semi-bold")};
    }

    &:focus-visible {
      outline: 2px solid ${makeColor("primary-600")};
      outline-offset: 2px;
    }
  }

  [role="tabpanel"] pre {
    margin: 0;
    border-radius: ${makeRem(12)};
    padding: ${makeSpace(24)};
    font-size: ${makeRem(14)};
    line-height: 1.6;
    overflow-x: auto;
  }

  .note {
    margin: ${makeSpace(12)} 0 0;
    font-size: ${makeRem(15)};
    color: ${makeColor("neutral-600")};
  }
`;

/** One library's sample. `note` is shown under its code. */
export function Tab(_props: { label: string; note?: ReactNode; children: ReactNode }) {
  return null; // rendered by Tabs
}

export function Tabs({ children }: { children: ReactNode }) {
  const id = useId();
  const tabs = Children.toArray(children).filter(isValidElement) as React.ReactElement<{
    label: string;
    note?: ReactNode;
    children: ReactNode;
  }>[];
  const [active, setActive] = useState(0);

  // Arrow keys move between tabs, as the ARIA tabs pattern expects.
  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div className={tabsStyles}>
      <div role="tablist" aria-label="Styling library" onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button
            key={tab.props.label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {tab.props.label}
          </button>
        ))}
      </div>
      {/* Every panel is in the HTML (search and llms.txt see all five); only one shows. */}
      {tabs.map((tab, i) => (
        <div
          key={tab.props.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== active}
        >
          {tab.props.children}
          {tab.props.note && <p className="note">{tab.props.note}</p>}
        </div>
      ))}
    </div>
  );
}

// ---- bento: the rest of the features, each with something to look at ------------

const bentoStyles = css`
  display: grid;
  gap: ${makeSpace(16)};

  ${makeResponsive({ from: "tablet" })} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: repeat(6, minmax(0, 1fr));

    & > .wide {
      grid-column: span 4;
    }
    & > .tall {
      grid-column: span 2;
      grid-row: span 2;
    }
    & > .half {
      grid-column: span 3;
    }
    & > .small {
      grid-column: span 2;
    }
  }

  & > article {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: ${makeSpace(20)};
    min-width: 0;
    padding: ${makeSpace(24)};
    border-radius: ${makeRem(16)};
    border: 1px solid ${makeColor("neutral-100")};
    background: ${makeColor("background")};
    overflow: hidden;
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      transform 160ms ease;

    /* a thin brand stripe along the top edge */
    &::before {
      content: "";
      position: absolute;
      inset: 0 0 auto;
      height: 3px;
      background: linear-gradient(
        90deg,
        ${makeColor("primary-500")},
        ${makeColor("secondary-500")}
      );
      opacity: 0;
      transition: opacity 160ms ease;
    }

    &:hover {
      border-color: ${makeColor("primary", { opacity: 0.35 })};
      box-shadow: 0 16px 40px -20px ${makeColor("neutral-900", { opacity: 0.35 })};
      transform: translateY(-2px);

      &::before {
        opacity: 1;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;

      &:hover {
        transform: none;
      }
    }
  }

  h3 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(19)};
    font-weight: ${makeFontWeight("bold")};
    letter-spacing: -0.01em;
  }

  .body {
    margin: 0;
    font-size: ${makeRem(15)};
    line-height: 1.55;
    color: ${makeColor("neutral-700")};

    code {
      font-size: 0.9em;
      color: ${makeColor("primary-800")};
      background: ${makeColor("primary", { opacity: 0.1 })};
      padding: 0.1em 0.35em;
      border-radius: ${makeRem(4)};
    }
  }

  /* the visual sits at the bottom, so tiles in a row line up */
  .visual {
    display: grid;
    gap: ${makeSpace(12)};
    margin-top: auto;
    min-width: 0;

    /* grid items default to min-width: auto; a long code line would widen
       the column and push the chips off the tile */
    & > * {
      min-width: 0;
    }

    & > p:empty {
      display: none;
    }
  }

  .code-block pre {
    margin: 0;
    padding: ${makeSpace(16)};
    border-radius: ${makeRem(10)};
    font-size: ${makeRem(13)};
    line-height: 1.6;
    overflow-x: auto;
  }
`;

/** A grid of feature tiles in a few sizes. */
export function Bento({ children }: { children: ReactNode }) {
  return <div className={bentoStyles}>{children}</div>;
}

export function Tile({
  title,
  body,
  size = "small",
  children
}: {
  title: string;
  body: ReactNode;
  /** On laptops: wide is 4 of 6 columns, half is 3, small is 2, tall is 2 across two rows. */
  size?: "wide" | "tall" | "half" | "small";
  /** Something to look at: a code block, a picture. */
  children?: ReactNode;
}) {
  return (
    <article className={size}>
      <div>
        <h3>{title}</h3>
        <p className="body">{body}</p>
      </div>
      {children && <div className="visual">{children}</div>}
    </article>
  );
}

const goneStyles = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${makeSpace(8)};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: ${makeSpace(4)} ${makeSpace(12)};
    border-radius: 999px;
    border: 1px dashed ${makeColor("neutral-300")};
    color: ${makeColor("neutral-600")};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(13)};
    text-decoration: line-through;
    text-decoration-color: ${makeColor("danger-500")};
    text-decoration-thickness: 2px;
  }
`;

/** Things you don't need, struck through. */
export function Gone({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className={goneStyles} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const themePreviewStyles = css`
  display: grid;
  gap: ${makeSpace(8)};

  figure {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: ${makeSpace(12)};
    margin: 0;
    padding: ${makeSpace(12)};
    border-radius: ${makeRem(12)};
    border: 1px solid ${makeColor("neutral-100")};
  }

  figcaption {
    grid-column: 1 / -1;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(12)};
  }

  .avatar {
    width: ${makeRem(32)};
    height: ${makeRem(32)};
    border-radius: 999px;
  }

  .lines {
    display: grid;
    gap: ${makeSpace(4)};

    span {
      height: ${makeRem(6)};
      border-radius: 999px;
    }
    span:last-child {
      width: 60%;
    }
  }

  .button {
    grid-column: 1 / -1;
    justify-self: start;
    padding: ${makeSpace(4)} ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    font-size: ${makeRem(12)};
    font-weight: ${makeFontWeight("semi-bold")};
  }

  .light {
    background: white;
    color: ${makeColor("neutral-700")};
    .avatar {
      background: ${makeColor("primary-200")};
    }
    .lines span {
      background: ${makeColor("neutral-100")};
    }
    .button {
      background: ${makeColor("primary-700")};
      color: white;
    }
  }

  .dark {
    background: #18181b;
    border-color: #27272a;
    color: #a1a1aa;
    .avatar {
      background: ${makeColor("primary-700")};
    }
    .lines span {
      background: #3f3f46;
    }
    .button {
      background: ${makeColor("primary-300")};
      color: #18181b;
    }
  }

  .theme {
    background: linear-gradient(
      135deg,
      ${makeColor("secondary-50")},
      ${makeColor("secondary-100")}
    );
    border-color: ${makeColor("secondary-200")};
    color: ${makeColor("secondary-800")};
    .avatar {
      background: ${makeColor("secondary-400")};
      border-radius: ${makeRem(8)};
    }
    .lines span {
      background: ${makeColor("secondary", { opacity: 0.25 })};
    }
    .button {
      background: ${makeColor("secondary-700")};
      color: white;
      border-radius: 999px;
    }
  }
`;

/** The same little screen drawn in light mode, dark mode and a theme. */
export function ThemePreview({ theme }: { theme: string }) {
  const looks = [
    { className: "light", caption: "color-scheme: light" },
    { className: "dark", caption: "color-scheme: dark" },
    { className: "theme", caption: `data-theme="${theme}"` }
  ];
  return (
    <div className={themePreviewStyles} aria-hidden="true">
      {looks.map((look) => (
        <figure key={look.className} className={look.className}>
          <figcaption>{look.caption}</figcaption>
          <span className="avatar" />
          <span className="lines">
            <span />
            <span />
          </span>
          <span className="button">Save</span>
        </figure>
      ))}
    </div>
  );
}

const windowStyles = css`
  min-width: 0;
  border-radius: ${makeRem(12)};
  overflow: hidden;
  background: #1e1e1e;
  box-shadow:
    0 1px 2px ${makeColor("neutral-900", { opacity: 0.1 })},
    0 24px 48px -12px ${makeColor("neutral-900", { opacity: 0.35 })};

  .bar {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(12)} ${makeSpace(16)};
    background: #2a2a2a;
    color: ${makeColor("neutral-300")};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(12)};

    i {
      width: ${makeRem(12)};
      height: ${makeRem(12)};
      border-radius: 50%;
      background: #4a4a4a;
    }
    span {
      margin-left: ${makeSpace(8)};
    }
  }

  pre {
    margin: 0;
    padding: ${makeSpace(24)};
    font-size: ${makeRem(14)};
    line-height: 1.6;
    overflow-x: auto;
  }
`;

/** A code block in editor chrome: three dots and a file name. */
export function Window({ file, children }: { file: string; children: ReactNode }) {
  return (
    <div className={windowStyles}>
      <div className="bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{file}</span>
      </div>
      {children}
    </div>
  );
}

// ---- sizes: what keyline adds to a bundle ------------------------------------------

const sizesStyles = css`
  padding: ${makeSpace(28)};
  border-radius: ${makeRem(16)};
  border: 1px solid ${makeColor("neutral-100")};
  background: ${makeColor("background")};
  box-shadow: 0 24px 48px -16px ${makeColor("neutral-900", { opacity: 0.18 })};

  .total {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    padding-bottom: ${makeSpace(20)};
    border-bottom: 1px solid ${makeColor("neutral-100")};

    strong {
      font-size: ${makeRem(56)};
      line-height: 1;
      font-weight: ${makeFontWeight("bold")};
      letter-spacing: -0.03em;
      color: ${makeColor("primary-700")};
    }

    span {
      font-size: ${makeRem(15)};
      line-height: 1.4;
      color: ${makeColor("neutral-700")};
    }
  }

  /* Beat Split's checklist styles, which reach any list inside it. */
  & ul.items {
    display: grid;
    gap: ${makeSpace(16)};
    margin: ${makeSpace(20)} 0 0;
    padding: 0;
    list-style: none;

    & > li {
      padding-left: 0;

      &::before {
        content: none;
      }
    }
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: ${makeSpace(12)};
    margin-bottom: ${makeSpace(8)};
    font-size: ${makeRem(15)};
    color: ${makeColor("neutral-800")};

    small {
      margin-left: ${makeSpace(8)};
      font-size: ${makeRem(13)};
      color: ${makeColor("neutral-600")};
    }

    b {
      flex: none;
      font-weight: ${makeFontWeight("semi-bold")};
      font-variant-numeric: tabular-nums;
      color: ${makeColor("neutral-900")};
    }
  }

  .track {
    height: ${makeRem(8)};
    border-radius: 999px;
    background: ${makeColor("neutral-100")};
    overflow: hidden;
  }

  .bar {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, ${makeColor("primary-500")}, ${makeColor("primary-700")});
  }

  .note {
    margin: ${makeSpace(20)} 0 0;
    font-size: ${makeRem(13)};
    color: ${makeColor("neutral-600")};
  }
`;

export type Size = {
  label: string;
  /** A short qualifier after the label, such as "JS" or "CSS". */
  kind?: string;
  /** The size as shown, e.g. "3.1 KB". */
  value: string;
  /** The size in bytes, to draw the bar to scale. */
  bytes: number;
};

/**
 * The bundle-size card: a total, then a bar per piece, drawn to scale
 * against the largest. A 0-byte piece gets an empty track, which is the point.
 */
export function Sizes({
  total,
  items,
  note
}: {
  total: { value: string; label: string };
  items: Size[];
  note?: ReactNode;
}) {
  const largest = Math.max(...items.map((item) => item.bytes));
  return (
    <div className={sizesStyles}>
      <p className="total">
        <strong>{total.value}</strong>
        <span>{total.label}</span>
      </p>
      <ul className="items">
        {items.map((item) => (
          <li key={item.label}>
            <div className="row">
              <span>
                {item.label}
                {item.kind && <small>{item.kind}</small>}
              </span>
              <b>{item.value}</b>
            </div>
            <div className="track" aria-hidden="true">
              <div className="bar" style={{ width: `${(item.bytes / largest) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      {note && <p className="note">{note}</p>}
    </div>
  );
}

// ---- steps ----------------------------------------------------------------------

const stepsStyles = css`
  display: grid;
  gap: ${makeSpace(24)};
  counter-reset: step;

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: repeat(3, 1fr);
  }

  & > * {
    min-width: 0;
  }

  article {
    display: flex;
    flex-direction: column;
    gap: ${makeSpace(12)};
    counter-increment: step;
  }

  h3 {
    display: flex;
    align-items: center;
    gap: ${makeSpace(12)};
    margin: 0;
    font-size: ${makeRem(20)};
    font-weight: ${makeFontWeight("semi-bold")};

    &::before {
      content: counter(step);
      display: grid;
      place-items: center;
      width: ${makeRem(32)};
      height: ${makeRem(32)};
      border-radius: 50%;
      background: ${makeColor("primary-700")};
      color: white;
      font-size: ${makeRem(15)};
    }
  }

  p {
    margin: 0;
    font-size: ${makeRem(16)};
    line-height: 1.6;
    color: ${makeColor("neutral-700")};
  }

  pre {
    margin: auto 0 0;
    border-radius: ${makeRem(10)};
    padding: ${makeSpace(20)};
    font-size: ${makeRem(13)};
    line-height: 1.6;
    overflow-x: auto;
  }
`;

export function Steps({ children }: { children: ReactNode }) {
  return <div className={stepsStyles}>{children}</div>;
}

/** One step: a title, a sentence, then a fenced code block from the MDX. */
export function Step({
  title,
  body,
  children
}: {
  title: string;
  body: ReactNode;
  children: ReactNode;
}) {
  return (
    <article>
      <h3>{title}</h3>
      <p>{body}</p>
      {children}
    </article>
  );
}

// ---- split: text beside a picture or code ---------------------------------------

const splitStyles = css`
  display: grid;
  gap: ${makeRem(48)};
  align-items: center;

  & > * {
    min-width: 0;
  }

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: 5fr 7fr;
  }

  .kicker {
    margin: 0 0 ${makeSpace(8)};
    font-size: ${makeRem(14)};
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-700")};
  }

  h2 {
    margin: 0 0 ${makeSpace(16)};
    font-size: ${makeRem(32)};
    line-height: 1.15;
    letter-spacing: -0.02em;
    font-weight: ${makeFontWeight("bold")};
  }

  p {
    margin: 0 0 ${makeSpace(16)};
    font-size: ${makeRem(17)};
    line-height: 1.65;
    color: ${makeColor("neutral-700")};
  }

  ul {
    margin: 0 0 ${makeSpace(24)};
    padding: 0;
    list-style: none;
    display: grid;
    gap: ${makeSpace(4)};
  }

  li {
    position: relative;
    padding-left: ${makeSpace(28)};
    font-size: ${makeRem(16)};
    line-height: 1.5;
    color: ${makeColor("neutral-800")};

    &::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: ${makeColor("primary-700")};
      font-weight: ${makeFontWeight("bold")};
    }
  }

  .more {
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-700")};
    text-decoration: none;

    &::after {
      content: " →";
    }
    &:hover {
      text-decoration: underline;
    }
  }

  /* stacked windows, or a picture */
  & > div:last-child {
    display: grid;
    gap: ${makeSpace(16)};
  }

  /* Inline code only: a code block's <code> keeps its highlighting. */
  :not(pre) > code {
    font-size: 0.9em;
    color: ${makeColor("primary-800")};
    background: ${makeColor("primary", { opacity: 0.1 })};
    padding: 0.1em 0.35em;
    border-radius: ${makeRem(4)};
  }

  img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: ${makeRem(12)};
    border: 1px solid ${makeColor("neutral-100")};
    box-shadow: 0 24px 48px -16px ${makeColor("neutral-900", { opacity: 0.25 })};
  }
`;

/**
 * Text on one side, a picture or code on the other. `points` become a
 * checklist; `more` is a link under it.
 */
export function Split({
  kicker,
  title,
  body,
  points,
  more,
  children
}: {
  kicker: string;
  title: string;
  body: ReactNode;
  points?: ReactNode[];
  more?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className={splitStyles}>
      <div>
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
        <p>{body}</p>
        {points && (
          <ul>
            {points.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        )}
        {more && (
          <Link className="more" to={more.to}>
            {more.label}
          </Link>
        )}
      </div>
      <div>{children}</div>
    </section>
  );
}

// ---- accessibility: checks grouped by where they happen ------------------------

const stagesStyles = css`
  display: grid;
  gap: ${makeSpace(16)};
  margin-top: ${makeRem(64)};

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: repeat(3, 1fr);
  }

  & > section {
    display: flex;
    flex-direction: column;
    border-radius: ${makeRem(16)};
    border: 1px solid ${makeColor("neutral-100")};
    background: ${makeColor("background")};
    overflow: hidden;
  }

  header {
    padding: ${makeSpace(24)};
    border-bottom: 1px solid ${makeColor("neutral-100")};
    background: ${makeColor("primary", { opacity: 0.05 })};
  }

  .stage {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    margin: 0 0 ${makeSpace(12)};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-800")};

    span {
      display: grid;
      place-items: center;
      width: ${makeRem(22)};
      height: ${makeRem(22)};
      border-radius: 999px;
      background: ${makeColor("primary-700")};
      color: white;
      font-size: ${makeRem(12)};
    }

    code {
      padding: ${makeRem(2)} ${makeSpace(8)};
      border-radius: ${makeRem(6)};
      background: ${makeColor("primary", { opacity: 0.12 })};
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: ${makeRem(12)};
    }
  }

  h3 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(20)};
    font-weight: ${makeFontWeight("bold")};
    letter-spacing: -0.01em;
  }

  header p {
    margin: 0;
    font-size: ${makeRem(15)};
    line-height: 1.55;
    color: ${makeColor("neutral-700")};
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    padding: ${makeSpace(20)} ${makeSpace(24)};

    & + li {
      border-top: 1px solid ${makeColor("neutral-100")};
    }
  }

  .criterion {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(4)};
  }

  .sc {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(12)};
    color: ${makeColor("secondary-700")};
  }

  .level {
    padding: 0 ${makeSpace(8)};
    border-radius: 999px;
    border: 1px solid ${makeColor("secondary", { opacity: 0.35 })};
    color: ${makeColor("secondary-800")};
    font-size: ${makeRem(11)};
    font-weight: ${makeFontWeight("bold")};
    letter-spacing: 0.04em;
  }

  h4 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(16)};
    font-weight: ${makeFontWeight("semi-bold")};
  }

  li p {
    margin: 0;
    font-size: ${makeRem(15)};
    line-height: 1.55;
    color: ${makeColor("neutral-700")};
  }
`;

export type Check = {
  title: string;
  body: ReactNode;
  /** The WCAG success criterion, e.g. "1.4.3". */
  sc: string;
  level: "A" | "AA" | "AAA";
};

export type Stage = {
  /** Where the check runs, shown as code: "keyline build", "root.css"... */
  tool: string;
  title: string;
  body: ReactNode;
  checks: Check[];
};

/** The accessibility checks, in columns by where they happen. */
export function Stages({ stages }: { stages: Stage[] }) {
  return (
    <div className={stagesStyles}>
      {stages.map((stage, i) => (
        <section key={stage.tool}>
          <header>
            <p className="stage">
              <span aria-hidden="true">{i + 1}</span>
              <code>{stage.tool}</code>
            </p>
            <h3>{stage.title}</h3>
            <p>{stage.body}</p>
          </header>
          <ul>
            {stage.checks.map((check) => (
              <li key={check.title}>
                <div className="criterion">
                  <span className="sc">WCAG {check.sc}</span>
                  <span className="level" aria-label={`Level ${check.level}`}>
                    {check.level}
                  </span>
                </div>
                <h4>{check.title}</h4>
                <p>{check.body}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ---- closing call to action -------------------------------------------------------

const ctaBandStyles = css`
  display: grid;
  justify-items: center;
  gap: ${makeSpace(20)};
  text-align: center;
  color: ${makeColor("neutral-50")};

  h2 {
    margin: 0;
    font-size: ${makeRem(36)};
    line-height: 1.15;
    letter-spacing: -0.02em;
    font-weight: ${makeFontWeight("bold")};
  }

  p {
    margin: 0;
    max-width: ${makeRem(560)};
    font-size: ${makeRem(18)};
    line-height: 1.6;
    color: ${makeColor("neutral-200")};
  }

  code {
    padding: ${makeSpace(12)} ${makeSpace(20)};
    border-radius: ${makeRem(10)};
    background: ${makeColor("neutral-50", { opacity: 0.08 })};
    border: 1px solid ${makeColor("neutral-50", { opacity: 0.15 })};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: ${makeRem(16)};

    &::before {
      content: "$ ";
      color: ${makeColor("primary-300")};
    }
  }

  a.primary {
    padding: ${makeSpace(12)} ${makeSpace(24)};
    border-radius: ${makeRem(8)};
    background: ${makeColor("primary-700")};
    color: white;
    font-weight: ${makeFontWeight("semi-bold")};
    text-decoration: none;

    &:hover {
      background: ${makeColor("primary-800")};
    }
  }
`;

export function CallToAction({
  title,
  body,
  install,
  link
}: {
  title: string;
  body: string;
  install: string;
  link: { to: string; label: string };
}) {
  return (
    <section className={ctaBandStyles}>
      <h2>{title}</h2>
      <p>{body}</p>
      <code>{install}</code>
      <Link className="primary" to={link.to}>
        {link.label}
      </Link>
    </section>
  );
}
