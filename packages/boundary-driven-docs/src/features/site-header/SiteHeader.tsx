import { css } from "@linaria/core";

import {
  makeFontWeight,
  makeLayer,
  makeResponsive,
  makeLayout,
  makeSemanticColor,
  makeSpace,
  makeText
} from "#tokens";
import { Logo } from "#ui/logo";

import { SiteHeaderThemeToggle } from "./SiteHeaderThemeToggle.tsx";

const headerCSS = css`
  position: sticky;
  top: 0;
  z-index: ${makeLayer("header")};
  height: ${makeLayout("header-height")};
  background: color-mix(in oklab, ${makeSemanticColor("page")} 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid ${makeSemanticColor("border")};
`;

const innerCSS = css`
  height: 100%;
  max-width: ${makeLayout("page-max-width")};
  margin: 0 auto;
  padding-inline: max(4vw, ${makeSpace(16)});
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${makeSpace(16)};
`;

const brandCSS = css`
  ${makeText("label")};
  display: flex;
  align-items: center;
  gap: ${makeSpace(12)};
  white-space: nowrap;

  b {
    font-weight: ${makeFontWeight("semi-bold")};
  }
`;

const endCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(20)};
`;

const metaCSS = css`
  ${makeText("caption")};
  color: ${makeSemanticColor("text-muted")};

  ${makeResponsive({ to: "tablet" })} {
    display: none;
  }
`;

export function SiteHeader() {
  return (
    <header className={headerCSS}>
      <div className={innerCSS}>
        <div className={brandCSS}>
          <Logo size={28} />
          <b>Boundary-Driven Architecture</b>
        </div>
        <div className={endCSS}>
          <span className={metaCSS}>routes → features → domain → platform → ui, on shared</span>
          <SiteHeaderThemeToggle />
        </div>
      </div>
    </header>
  );
}
