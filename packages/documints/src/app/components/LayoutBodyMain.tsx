import type { FC, ReactNode } from "react";

import {
  makeColor,
  makeFontWeight,
  makeLayout,
  makeRem,
  makeReset,
  makeResponsive
} from "@documints/tokens";
import { css } from "@linaria/core";

const layoutBodyMainStyles = css`
  grid-area: layout-main;
  /* a grid item's min-width defaults to its content's, so a long code line
  or table would widen the column instead of scrolling inside itself */
  min-width: 0;
  background: ${makeColor("background")};
  position: sticky;
  top: ${makeLayout("header-height")};

  /* where TOC links and #hash loads land: clear of the sticky header plus
  the collapsed sidebar bar (below "laptop") or the breadcrumb (from it) */
  [id] {
    scroll-margin-top: ${`calc(${makeLayout("header-height")} + ${makeRem(64)})`};

    ${makeResponsive({ from: "laptop" })} {
      scroll-margin-top: ${`calc(${makeLayout("header-height")} + ${makeRem(88)})`};
    }
  }

  &:not(pre) {
    code {
      background: ${makeColor("neutral-100")};
    }
  }

  code {
    background: ${makeColor("neutral-50", { opacity: 0.5 })};
    padding: ${makeRem(4)};
    border-radius: ${makeRem(4)};
  }

  p,
  li {
    code {
      font-size: ${makeRem(12)};
    }
  }

  blockquote {
    background-color: ${makeColor("secondary-500", {
      opacity: 0.1
    })} !important;
    margin: 0;
    padding: ${makeRem(16)};
    border-radius: ${makeRem(8)};
    border: ${makeRem(2)} solid ${makeColor("secondary")};

    & > p {
      margin: 0;
      font-size: ${makeRem(14)} !important;
    }
  }

  /* screenshots are often 2x: fit them to the column, keeping their shape */
  img {
    display: block;
    max-width: 100%;
    height: auto;
    border: ${makeRem(1)} solid ${makeColor("neutral-200")};
    border-radius: ${makeRem(8)};
  }

  table {
    --bd-table-border: ${makeRem(1)} solid ${makeColor("neutral-50")};
    border-spacing: 0;
    border: var(--bd-table-border);
    width: 100%;
    font-size: ${makeRem(14)};

    /* on phones, wide tables scroll sideways inside themselves */
    ${makeResponsive({ to: "tablet" })} {
      display: block;
      overflow-x: auto;
    }

    code {
      font-size: ${makeRem(12)};
      color: ${makeColor("secondary")};
    }

    thead {
      background: ${makeColor("secondary-50", {
        opacity: 0.3
      })};
    }

    tr {
      &:not(:last-child) {
        td {
          border-bottom: var(--bd-table-border);
        }
      }
    }

    th {
      border-bottom: var(--bd-table-border);
    }

    th,
    td {
      padding: ${makeRem(8)} ${makeRem(16)};
      text-align: left;
      &:not(:last-child) {
        border-right: var(--bd-table-border);
      }
    }
  }

  pre {
    & > code {
      background: initial;
      padding: initial;
      border-radius: initial;
    }
  }

  & > div {
    padding: 0 ${makeRem(16)} ${makeRem(48)} ${makeRem(16)};
    max-width: ${makeRem(668)};

    ${makeResponsive({ from: "tablet" })} {
      padding: 0 ${makeRem(32)} ${makeRem(48)} ${makeRem(32)};
    }

    /*
     * Vertical rhythm. Body text is 16px on a 28px line, and every gap is on
     * the 4px grid. Spacing follows proximity: things that belong together sit
     * closer than things that don't. So list items are closer than paragraphs,
     * and a heading has much more space above it than below, which ties it to
     * the section it starts. The general rules use :where() so they carry no
     * weight of their own: the heading rules below always win.
     */
    & > :where(*) {
      margin-block: 0;
    }
    & > :where(*) + :where(*) {
      margin-top: ${makeRem(20)};
    }
    /* code, tables and quotes are boxes: give them a little more room */
    & > :where(*) + :where(.code-block, table, blockquote),
    & > :where(.code-block, table, blockquote) + :where(*) {
      margin-top: ${makeRem(24)};
    }
    .code-block > pre {
      margin: 0;
    }

    h1,
    h2,
    h3 {
      background: ${makeColor("background")};
      margin: 0;
    }

    h1 {
      padding-top: 0.83em;
      font-size: ${makeRem(32)};
      overflow-wrap: anywhere;

      ${makeResponsive({ from: "tablet" })} {
        font-size: ${makeRem(40)};
      }
    }
    & > h1 + * {
      margin-top: ${makeRem(24)};
    }

    h2 {
      border-bottom: 1px solid ${makeColor("neutral-100")};
      padding-bottom: ${makeRem(8)};
    }
    & > * + h2 {
      margin-top: ${makeRem(48)};
    }
    & > h2 + * {
      margin-top: ${makeRem(16)};
    }

    & > * + h3 {
      margin-top: ${makeRem(32)};
    }
    & > h3 + * {
      margin-top: ${makeRem(12)};
    }

    a {
      ${makeReset("anchor")};
    }

    p,
    ul > li {
      font-size: ${makeRem(16)};
      line-height: ${makeRem(28)};
      z-index: 9;
    }

    /* Lines in a list sit a little tighter than in a paragraph: with 28px
       lines, the leading alone put ~12px between items before any margin. */
    ul > li,
    ol > li {
      line-height: ${makeRem(24)};
    }

    /* links read as links wherever prose goes, tables included */
    p,
    ul > li,
    td {
      a {
        background-color: ${makeColor("secondary-50", {
          opacity: 0.2
        })};
        color: ${makeColor("secondary-700")} !important;
        padding: 0 ${makeRem(4)};
        font-weight: ${makeFontWeight("bold")};
        text-decoration: underline;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    /* list items sit closer than paragraphs, so a list reads as one block */
    li + li,
    li > ul,
    li > ol {
      margin-top: ${makeRem(4)};
    }
    li > p {
      margin: 0;
    }
  }
`;

export const LayoutBodyMain: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <section className={layoutBodyMainStyles}>
      <div>{children}</div>
    </section>
  );
};
