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
  padding: ${makeRem(64)} ${makeSpace(24)} ${makeRem(96)};
  font-family: ${makeFontFamily("sans")};

  /* MDX wraps loose text in <p>; the sections below set their own spacing. */
  & > p:empty {
    display: none;
  }
`;

export function Page({ children }: { children: ReactNode }) {
  return <div className={pageStyles}>{children}</div>;
}

// ---- hero -----------------------------------------------------------------------

const heroStyles = css`
  display: grid;
  gap: ${makeRem(48)};
  align-items: center;
  margin-bottom: ${makeRem(96)};

  /* Grid items default to min-width: auto, so a long code line would widen
     the page instead of scrolling inside its block. */
  & > * {
    min-width: 0;
  }

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: 1fr 1fr;
  }

  .eyebrow {
    font-weight: ${makeFontWeight("semi-bold")};
    color: ${makeColor("primary-700")};
    letter-spacing: 0.04em;
    text-transform: uppercase;
    font-size: ${makeRem(14)};
    margin: 0 0 ${makeSpace(12)};
  }

  h1 {
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(44)};
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin: 0 0 ${makeSpace(16)};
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

  /* The code sample: a highlighted block from the MDX. */
  .sample pre {
    margin: 0;
    border-radius: ${makeRem(12)};
    padding: ${makeSpace(24)};
    font-size: ${makeRem(14)};
    line-height: 1.6;
    overflow-x: auto;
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
  lede,
  links,
  install,
  children
}: {
  eyebrow: string;
  title: string;
  lede: string;
  links: HeroLink[];
  install: string;
  /** The code sample beside the text: a fenced code block in the MDX. */
  children: ReactNode;
}) {
  return (
    <section className={heroStyles}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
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
      <div className="sample">{children}</div>
    </section>
  );
}

// ---- sections -------------------------------------------------------------------

const sectionStyles = css`
  margin-bottom: ${makeRem(96)};

  h2 {
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(32)};
    line-height: 1.2;
    letter-spacing: -0.01em;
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
  title,
  intro,
  children
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={sectionStyles}>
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

// ---- features -------------------------------------------------------------------

const featuresStyles = css`
  display: grid;
  gap: ${makeSpace(16)};

  ${makeResponsive({ from: "tablet" })} {
    grid-template-columns: repeat(2, 1fr);
  }
  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: repeat(3, 1fr);
  }

  article {
    padding: ${makeSpace(24)};
    border: 1px solid ${makeColor("neutral-200")};
    border-radius: ${makeRem(12)};
  }

  h3 {
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(18)};
    margin: 0 0 ${makeSpace(8)};
  }

  p {
    margin: 0;
    font-size: ${makeRem(15)};
    line-height: 1.6;
    color: ${makeColor("neutral-700")};
  }

  code {
    font-size: 0.9em;
    color: ${makeColor("primary-800")};
    background: ${makeColor("primary", { opacity: 0.1 })};
    padding: 0.1em 0.35em;
    border-radius: ${makeRem(4)};
  }
`;

export type Feature = { title: string; body: ReactNode };

export function Features({ items }: { items: Feature[] }) {
  return (
    <div className={featuresStyles}>
      {items.map((item) => (
        <article key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}
