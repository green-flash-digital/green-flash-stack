/**
 * Studio's one sidebar: the logo and the sections. Collapses to icons (labels
 * become tooltips) and expands to icons and words. The choice lives in a
 * cookie so the server renders it the same way and the page doesn't jump.
 */
import { useState } from "react";
import { Link, NavLink } from "react-router";

import { makeColor, makeFontWeight, makeRem, makeReset, makeSpace } from "@keylinejs/studio-tokens";
import { css } from "@linaria/core";

import { KeylineMark } from "./KeylineMark";
import { SECTIONS } from "./sections";

export const NAV_COOKIE = "studio-nav";

/** Whether the request's cookie says the sidebar is collapsed. */
export function navCollapsedFromCookie(cookieHeader: string | null): boolean {
  return /(?:^|;\s*)studio-nav=collapsed(?:;|$)/.test(cookieHeader ?? "");
}

const styles = css`
  grid-area: nav;
  display: flex;
  flex-direction: column;
  gap: ${makeSpace(8)};
  width: ${makeRem(200)};
  padding: ${makeSpace(8)};
  border-right: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  overflow: hidden auto;
  transition: width 0.15s ease-in-out;

  &[data-collapsed="true"] {
    width: ${makeRem(56)};

    .label {
      display: none;
    }

    .home,
    ul a,
    .toggle {
      justify-content: center;
      padding-inline: 0;
    }

    .toggle svg {
      rotate: 180deg;
    }
  }

  .home {
    ${makeReset("anchor")};
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(4)} ${makeSpace(4)} ${makeSpace(8)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
    font-weight: ${makeFontWeight("bold")};
    font-size: ${makeRem(14)};
    white-space: nowrap;

    svg {
      width: ${makeRem(32)};
      height: ${makeRem(32)};
      flex-shrink: 0;
    }
  }

  ul {
    ${makeReset("ul")};
    display: flex;
    flex-direction: column;
    gap: ${makeRem(2)};
    flex: 1;
  }

  ul a {
    ${makeReset("anchor")};
  }

  .toggle {
    ${makeReset("button")};
    margin-top: auto;
    cursor: pointer;
  }

  ul a,
  .toggle {
    display: flex;
    align-items: center;
    gap: ${makeSpace(12)};
    width: 100%;
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-radius: ${makeSpace(8)};
    font-size: ${makeRem(14)};
    font-weight: ${makeFontWeight("medium")};
    white-space: nowrap;
    color: ${makeColor("neutral", { opacity: 0.75 })};
    transition:
      background 0.15s ease-in-out,
      color 0.15s ease-in-out;

    svg {
      flex-shrink: 0;
    }

    &:hover {
      background: ${makeColor("neutral", { opacity: 0.06 })};
      color: ${makeColor("neutral")};
    }
  }

  ul a {
    &.active {
      background: ${makeColor("primary-500", { opacity: 0.12 })};
      color: ${makeColor("primary-400")};
    }
  }
`;

function IconSidebarToggle({ dxSize }: { dxSize: number }) {
  return (
    <svg viewBox="0 0 24 24" width={dxSize} height={dxSize} fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 4v16" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M15.5 10l-2 2 2 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StudioNav({ initialCollapsed }: { initialCollapsed: boolean }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${NAV_COOKIE}=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <nav className={styles} data-collapsed={collapsed} aria-label="Studio sections">
      <Link className="home" to="/" title="Keyline Studio">
        <KeylineMark size={32} />
        <span className="label">Keyline Studio</span>
      </Link>
      <ul>
        {SECTIONS.map(({ id, title, Icon }) => (
          <li key={id}>
            {/* title only when collapsed: the visible label already names it otherwise */}
            <NavLink to={`/config/${id}`} title={collapsed ? title : undefined} aria-label={title}>
              <Icon dxSize={18} />
              <span className="label">{title}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="toggle"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : undefined}
      >
        <IconSidebarToggle dxSize={18} />
        <span className="label">Collapse</span>
      </button>
    </nav>
  );
}
