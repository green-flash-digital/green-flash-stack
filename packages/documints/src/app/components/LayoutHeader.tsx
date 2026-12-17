import type { FC } from "react";
import { NavLink } from "react-router";

import {
  makeColor,
  makeFontWeight,
  makeLayout,
  makeRem,
  makeResponsive,
  makeSpace
} from "@documints/tokens";
import { css } from "@linaria/core";

import type { DocumintResolvedHeader } from "../../config/config.utils.js";
import { LayoutHeaderLinks } from "./LayoutHeaderLinks.js";
import { LayoutHeaderMenu } from "./LayoutHeaderMenu.js";
import { LayoutHeaderSearch } from "./LayoutHeaderSearch.js";

const layoutHeaderStyles = css`
  grid-area: layout-header;
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  min-width: 0;
  padding: 0 ${makeSpace(16)};
  border-bottom: 1px solid ${makeColor("neutral-100")};
  background: ${makeColor("background")};
  z-index: 10;

  & > div {
    flex: 1;
    height: 100%;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: 100%;
    gap: ${makeRem(16)};
    max-width: ${makeLayout("max-width")};
    min-width: 0;
    margin: 0 auto;
  }

  ${makeResponsive({ from: "tablet" })} {
    padding: 0 ${makeSpace(32)};
  }
`;

const rightGroupStyles = css`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${makeRem(8)};
  min-width: 0;

  ${makeResponsive({ from: "tablet" })} {
    gap: ${makeRem(16)};
  }
`;

const anchorCSS = css`
  margin: 0;
  padding: 0;
  text-decoration: none;
  height: 100%;
  display: block;
  display: flex;
  align-items: center;
  gap: ${makeRem(16)};

  &:visited {
    color: inherit;
  }
`;

const imgStyles = css`
  height: 60%;
  width: auto;
  object-fit: contain;
`;

const divStyles = css`
  font-size: ${makeRem(16)};
  text-transform: uppercase;
  color: ${makeColor("neutral")};
  font-weight: ${makeFontWeight("bold")};
`;

export type LayoutHeaderProps = { header: DocumintResolvedHeader | undefined };

export const LayoutHeader: FC<LayoutHeaderProps> = ({ header }) => {
  return (
    <header className={layoutHeaderStyles}>
      <div>
        {header && (
          <NavLink to="/" className={anchorCSS}>
            {header.logo ? (
              <img className={imgStyles} src={header.logo.src} alt={header.logo.alt} />
            ) : (
              header.title && <div className={divStyles}>{header.title}</div>
            )}
          </NavLink>
        )}
        <div className={rightGroupStyles}>
          <LayoutHeaderSearch />
          <LayoutHeaderLinks links={header?.links} />
          <LayoutHeaderMenu links={header?.links} />
        </div>
      </div>
    </header>
  );
};
