import { type FC, type MouseEventHandler, useCallback, useId, useState } from "react";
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

import type { DocumintRouteManifestGraphObject } from "../../utils/util.types.js";
import { LayoutBodyNavItem } from "./LayoutBodyNavItem.js";
import { IconChevronDown, IconMenu } from "./LayoutIcons.js";
import { LayoutTextOverline } from "./LayoutTextOverline.js";

/**
 * Below "laptop" the sidebar has no column of its own: it's a bar under the
 * header, sticky while scrolling, whose toggle opens the page list in place.
 * From "laptop" it's the usual sticky column and the toggle is hidden.
 */

const navContentStyles = css`
  padding: ${makeRem(8)} ${makeRem(16)} ${makeRem(16)};
  max-height: ${`calc(100dvh - ${makeLayout("header-height")} - ${makeRem(48)})`};
  overflow-y: auto;
  overscroll-behavior: contain;

  h1 {
    margin: 0;
  }

  ${makeResponsive({ to: "laptop" })} {
    &:not([data-open]) {
      display: none;
    }
  }

  ${makeResponsive({ from: "laptop" })} {
    padding: ${makeRem(32)};
    max-height: none;
    overflow-y: visible;
  }
`;

const toggleStyles = css`
  ${makeReset("button")};
  display: flex;
  align-items: center;
  gap: ${makeRem(8)};
  width: 100%;
  height: ${makeRem(48)};
  padding: 0 ${makeRem(16)};
  font-family: ${makeFontFamily("sans")};
  font-size: ${makeRem(14)};
  font-weight: ${makeFontWeight("semi-bold")};
  color: ${makeColor("neutral-800")};
  cursor: pointer;

  & > svg:last-child {
    margin-left: auto;
    transition: transform 0.15s ease-in-out;
  }

  &[aria-expanded="true"] > svg:last-child {
    transform: rotate(180deg);
  }

  ${makeResponsive({ from: "laptop" })} {
    display: none;
  }
`;

const navStyles = css`
  grid-area: layout-sidebar;
  align-self: start;
  position: sticky;
  top: ${makeLayout("header-height")};
  z-index: 9;
  min-width: 0;
  background: ${makeColor("background")};
  border-bottom: ${makeRem(1)} solid ${makeColor("neutral-100")};

  ${makeResponsive({ from: "laptop" })} {
    z-index: auto;
    background: none;
    border-bottom: none;
    border-right: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.5 })};
    /* Cap the column at the window, not the page, so a long page list scrolls
       on its own while the page scrolls beside it. */
    max-height: ${`calc(100dvh - ${makeLayout("header-height")})`};
    overflow-y: auto;
    overscroll-behavior: contain;
  }
`;

const sectionStyles = css`
  margin-bottom: ${makeRem(16)};
  & + & {
    padding-top: ${makeRem(16)};
    border-top: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.5 })};
  }
`;

const anchorOverlineCSS = css`
  ${makeReset("anchor")};

  &.active,
  &:hover {
    & > * {
      font-weight: ${makeFontWeight("bold")};
      color: ${makeColor("primary")};
    }
  }
`;

export const LayoutBodyNav: FC<{
  graph: DocumintRouteManifestGraphObject;
}> = ({ graph }) => {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  // Picking a page closes the list - client-side navigation keeps this
  // component mounted, so it wouldn't close on its own.
  const closeOnLink = useCallback<MouseEventHandler<HTMLDivElement>>((event) => {
    if ((event.target as Element).closest("a")) setIsOpen(false);
  }, []);

  return (
    <nav className={navStyles} aria-label="Docs">
      <button
        type="button"
        className={toggleStyles}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <IconMenu width={18} height={18} />
        Menu
        <IconChevronDown />
      </button>
      <div
        id={contentId}
        className={navContentStyles}
        data-open={isOpen || undefined}
        onClick={closeOnLink}
      >
        {Object.values(graph).map((graphValue) => {
          return Object.entries(graphValue.pages).map(([sectionKey, sectionValues]) => {
            return (
              <section key={sectionKey} className={sectionStyles}>
                {sectionValues.synthetic ? (
                  <LayoutTextOverline>{sectionValues.fileNameFormatted}</LayoutTextOverline>
                ) : (
                  <NavLink to={sectionValues.routePath} className={anchorOverlineCSS}>
                    <LayoutTextOverline>{sectionValues.fileNameFormatted}</LayoutTextOverline>
                  </NavLink>
                )}
                <LayoutBodyNavItem graph={sectionValues.pages} />
              </section>
            );
          });
        })}
      </div>
    </nav>
  );
};
