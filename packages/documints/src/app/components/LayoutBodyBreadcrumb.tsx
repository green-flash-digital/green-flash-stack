import type { JSX } from "react";
import { forwardRef } from "react";

import { makeColor, makeLayout, makeRem, makeReset, makeResponsive } from "@documints/tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

export type LayoutBodyBreadcrumbPropsNative = JSX.IntrinsicElements["nav"];
export type LayoutBodyBreadcrumbProps = LayoutBodyBreadcrumbPropsNative;

// Sticky only from "laptop" - below that the collapsed sidebar
// (LayoutBodyNav) is the bar that sticks under the header.
const styles = css`
  grid-area: layout-breadcrumb;
  min-width: 0;
  background: ${makeColor("background")};

  ${makeResponsive({ from: "laptop" })} {
    position: sticky;
    top: ${makeLayout("header-height")};
    z-index: 10;
  }

  ul {
    ${makeReset("ul")};
    display: flex;
    flex-wrap: wrap;
    column-gap: ${makeRem(24)};
    row-gap: ${makeRem(4)};
    padding-top: ${makeRem(16)};
    padding-bottom: ${makeRem(16)};
    margin-left: ${makeRem(16)};
    margin-right: ${makeRem(16)};

    ${makeResponsive({ from: "tablet" })} {
      padding-top: ${makeRem(24)};
      padding-bottom: ${makeRem(24)};
      margin-left: ${makeRem(32)};
      margin-right: ${makeRem(32)};
    }

    border-bottom: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.5 })};

    & > li {
      position: relative;

      a {
        text-decoration: none;
      }

      &:not(:first-child) {
        &:before {
          position: absolute;
          left: -${makeRem(13)};
          content: "/";
        }
      }
    }
  }
`;

export const LayoutBodyBreadcrumb = forwardRef<HTMLElement, LayoutBodyBreadcrumbProps>(
  function LayoutBodyBreadcrumb({ children, className, ...restProps }, ref) {
    return (
      <nav {...restProps} className={classes(className, styles)} ref={ref}>
        {children}
      </nav>
    );
  }
);
