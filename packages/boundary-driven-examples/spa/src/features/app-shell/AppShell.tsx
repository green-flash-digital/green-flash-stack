import type { ReactNode } from "react";

import {
  makeLayer,
  makeLayout,
  makeResponsive,
  makeSemanticColor,
  makeSpace
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { AppShellHeader } from "./AppShellHeader.tsx";
import { AppShellNav } from "./AppShellNav.tsx";

const shellCSS = css`
  display: grid;
  grid-template-columns: ${makeLayout("sidebar-width")} minmax(0, 1fr);
  grid-template-rows: ${makeLayout("header-height")} minmax(0, 1fr);
  grid-template-areas:
    "header header"
    "nav main";
  min-height: 100dvh;

  ${makeResponsive({ to: "tablet" })} {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: ${makeLayout("header-height")} auto minmax(0, 1fr);
    grid-template-areas: "header" "nav" "main";
  }
`;

const headerAreaCSS = css`
  grid-area: header;
  position: sticky;
  top: 0;
  z-index: ${makeLayer("sticky")};
`;

const navAreaCSS = css`
  grid-area: nav;
  border-right: 1px solid ${makeSemanticColor("border")};
  background: ${makeSemanticColor("surface-sunken")};
  padding: ${makeSpace(12)};

  ${makeResponsive({ to: "tablet" })} {
    border-right: 0;
    border-bottom: 1px solid ${makeSemanticColor("border")};
  }
`;

const mainAreaCSS = css`
  grid-area: main;
`;

/**
 * The frame around every screen: header with search, navigation, and the
 * screen itself as children.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={shellCSS}>
      <div className={headerAreaCSS}>
        <AppShellHeader />
      </div>
      <nav className={navAreaCSS} aria-label="Main">
        <AppShellNav />
      </nav>
      <main className={mainAreaCSS}>{children}</main>
    </div>
  );
}
