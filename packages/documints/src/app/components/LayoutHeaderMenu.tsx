import { type FC, type MouseEventHandler, useCallback, useEffect, useId, useState } from "react";
import { NavLink } from "react-router";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeLayout,
  makeRem,
  makeReset,
  makeResponsive
} from "@documints/tokens";
import { css } from "@linaria/core";
import { match } from "ts-pattern";

import type { DocumintResolvedHeaderLink } from "../../config/config.utils.js";
import { IconClose, IconMenu } from "./LayoutIcons.js";
import { LayoutTextOverline } from "./LayoutTextOverline.js";

/**
 * The header's links for narrow screens, where LayoutHeaderLinks (dropdowns
 * side by side) doesn't fit: one button that opens a panel below the header
 * listing every link, with dropdowns expanded in place. Hidden from "tablet",
 * where LayoutHeaderLinks takes over.
 */

const rootStyles = css`
  ${makeResponsive({ from: "tablet" })} {
    display: none;
  }
`;

const toggleStyles = css`
  ${makeReset("button")};
  display: grid;
  place-content: center;
  height: ${makeRem(32)};
  width: ${makeRem(32)};
  border-radius: ${makeRem(6)};
  color: ${makeColor("neutral-800")};
  cursor: pointer;

  &:hover,
  &[aria-expanded="true"] {
    color: ${makeColor("primary")};
  }
`;

const panelStyles = css`
  position: fixed;
  top: ${makeLayout("header-height")};
  left: 0;
  right: 0;
  max-height: ${`calc(100dvh - ${makeLayout("header-height")})`};
  overflow-y: auto;
  overscroll-behavior: contain;
  background: ${makeColor("background")};
  border-bottom: ${makeRem(1)} solid ${makeColor("neutral-100")};
  box-shadow: 0 ${makeRem(16)} ${makeRem(32)} ${makeColor("neutral", { opacity: 0.12 })};
  padding: ${makeRem(8)} ${makeRem(16)} ${makeRem(16)};
  font-family: ${makeFontFamily("sans")};
`;

const groupStyles = css`
  ${makeReset("ul")};
  padding: ${makeRem(8)} 0;

  & + & {
    border-top: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.5 })};
  }

  ul {
    ${makeReset("ul")};
  }
`;

const overlineStyles = css`
  padding: ${makeRem(12)} ${makeRem(8)} ${makeRem(4)};
`;

const linkStyles = css`
  ${makeReset("anchor")};
  display: block;
  padding: ${makeRem(8)};
  border-radius: ${makeRem(4)};
  font-size: ${makeRem(16)};
  color: ${makeColor("neutral-800")};

  .sub-title {
    font-size: ${makeRem(14)};
    color: ${makeColor("neutral-500")};
  }

  &:hover,
  &.active {
    color: ${makeColor("primary")};
  }

  &.active {
    font-weight: ${makeFontWeight("semi-bold")};
    background: ${makeColor("primary-300", { opacity: 0.2 })};
  }
`;

export const LayoutHeaderMenu: FC<{
  links?: DocumintResolvedHeaderLink[][];
}> = ({ links = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Following any link closes the panel - client-side navigation keeps this
  // component mounted, so it wouldn't close on its own.
  const closeOnLink = useCallback<MouseEventHandler<HTMLDivElement>>((event) => {
    if ((event.target as Element).closest("a")) setIsOpen(false);
  }, []);

  if (links.length === 0) return null;

  return (
    <div className={rootStyles}>
      <button
        type="button"
        className={toggleStyles}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        {isOpen ? <IconClose /> : <IconMenu />}
      </button>
      <div id={panelId} className={panelStyles} hidden={!isOpen} onClick={closeOnLink}>
        {links.map((linkSection, i) => (
          <ul className={groupStyles} key={`section-${i.toString()}`}>
            {linkSection.map((link, j) => (
              <li key={`link-${j.toString()}`}>
                {match(link)
                  .with({ type: "dropdown" }, (dropdownLink) => (
                    <>
                      <LayoutTextOverline className={overlineStyles}>
                        {dropdownLink.text}
                      </LayoutTextOverline>
                      <ul>
                        {dropdownLink.items.map((item) => (
                          <li key={item.href}>
                            <NavLink to={item.href} className={linkStyles}>
                              <div>{item.text}</div>
                              {item.subText && <div className="sub-title">{item.subText}</div>}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </>
                  ))
                  .with({ type: "internal" }, (internalLink) => (
                    <NavLink to={internalLink.href} className={linkStyles}>
                      {internalLink.text}
                    </NavLink>
                  ))
                  .with({ type: "text" }, (textLink) => (
                    <a href={textLink.href} className={linkStyles}>
                      {textLink.text}
                    </a>
                  ))
                  .with({ type: "social" }, (socialLink) => (
                    <a
                      href={socialLink.href}
                      className={linkStyles}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {socialLink.label}
                    </a>
                  ))
                  .exhaustive()}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};
