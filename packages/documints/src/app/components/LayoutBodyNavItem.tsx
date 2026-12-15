import type { FC } from "react";
import { NavLink } from "react-router";

import type { DocumintRouteManifestGraphObject } from "../../utils/util.types.js";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { makeColor, makeFontWeight, makeRem } from "@documints/tokens";

const ulStyles = css`
  list-style-type: none;
  padding-left: 0;
  margin-left: 0;
  position: relative;

  &.nested {
    li {
      margin-left: ${makeRem(16)};

      &:before {
        content: "";
        position: absolute;
        left: ${makeRem(8)};
        top: 0;
        bottom: 0;
        width: ${makeRem(1)};
        background: ${makeColor("neutral-50")};
      }
    }
  }

  li {
    padding: 0;
  }
`;

const anchorCss = css`
  height: ${makeRem(24)};
  text-decoration: none;
  color: ${makeColor("neutral")};
  padding: ${makeRem(2)} ${makeRem(8)};
  border-radius: ${makeRem(4)};
  font-size: ${makeRem(14)};
  display: flex;
  align-items: center;
  margin-bottom: ${makeRem(4)};
  transition: all 0.15s ease-in-out;

  &:visited {
    color: inherit;
  }

  &.active {
    background: ${makeColor("primary-300", { opacity: 0.2 })};
    color: ${makeColor("primary")};
    font-weight: ${makeFontWeight("source-sans-3-semi-bold")};
  }
  &:not(.active) {
    &:hover {
      background: ${makeColor("primary-200", {
        opacity: 0.2
      })};
      color: ${makeColor("primary")};
      font-weight: ${makeFontWeight("source-sans-3-semi-bold")};
    }
  }
`;

const groupLabelCss = css`
  height: ${makeRem(24)};
  color: ${makeColor("neutral")};
  padding: ${makeRem(2)} ${makeRem(8)};
  font-size: ${makeRem(14)};
  display: flex;
  align-items: center;
  margin-bottom: ${makeRem(4)};
  font-weight: ${makeFontWeight("source-sans-3-semi-bold")};
`;

/**
 * Recursive component designed to create a sidebar tree form
 * nested pages.
 */
export type NavItemProps = {
  graph: DocumintRouteManifestGraphObject;
  isNested?: boolean;
};
export const LayoutBodyNavItem: FC<NavItemProps> = ({ graph, isNested = false }) => {
  return (
    <ul className={classes(ulStyles, { nested: isNested })}>
      {Object.entries(graph).map(([graphKey, graphValue]) => {
        return (
          <li key={graphKey}>
            {graphValue.synthetic ? (
              <span className={groupLabelCss}>{graphValue.fileNameFormatted}</span>
            ) : (
              <NavLink to={graphValue.routePath} className={anchorCss} end>
                {graphValue.fileNameFormatted}
              </NavLink>
            )}
            {Object.entries(graphValue.pages).length > 0 ? (
              <LayoutBodyNavItem graph={graphValue.pages} isNested />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};
