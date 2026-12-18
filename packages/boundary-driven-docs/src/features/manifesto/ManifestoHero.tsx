import type { ReactNode } from "react";

import { css } from "@linaria/core";

import { makeFontWeight, makeResponsive, makeSemanticColor, makeSpace, makeText } from "#tokens";
import { Logo } from "#ui/logo";

const heroCSS = css`
  padding-block: ${makeSpace(80)} ${makeSpace(56)};

  ${makeResponsive({ to: "tablet" })} {
    padding-block: ${makeSpace(40)} ${makeSpace(24)};
  }
`;

/** The social card's lockup, centered: the mark, the wordmark, the tagline, then what this page is. */
const lockupCSS = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

const wordmarkCSS = css`
  margin: ${makeSpace(24)} 0 0;
  font-size: clamp(2.75rem, 6vw, 4.75rem);
  line-height: 1.06;
  font-weight: ${makeFontWeight("semi-bold")};
  letter-spacing: -0.035em;

  span {
    display: block;
    color: color-mix(in oklab, ${makeSemanticColor("text")} 55%, transparent);
  }
`;

const taglineCSS = css`
  ${makeText("title")};
  max-width: 36rem;
  margin: ${makeSpace(24)} 0 0;
  color: ${makeSemanticColor("text-muted")};
  font-weight: ${makeFontWeight("regular")};
  text-wrap: balance;
`;

const subtitleCSS = css`
  ${makeText("caption")};
  margin: ${makeSpace(32)} 0 0;
  color: ${makeSemanticColor("text-muted")};
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

/** The intro is prose, so it reads left-aligned in a centered column. */
const introCSS = css`
  max-width: 46rem;
  margin: ${makeSpace(40)} auto 0;
  color: ${makeSemanticColor("text-muted")};
  & > div {
    ${makeText("body-lg")};
  }
`;

export function ManifestoHero({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <header className={heroCSS}>
      <div className={lockupCSS}>
        <Logo size={64} />
        <h1 className={wordmarkCSS}>
          Boundary-Driven <span>Architecture</span>
        </h1>
        <p className={taglineCSS}>
          Every dependency crosses a boundary, and every boundary has exactly one door.
        </p>
        <p className={subtitleCSS}>{subtitle}</p>
      </div>
      <div className={introCSS}>{children}</div>
    </header>
  );
}
