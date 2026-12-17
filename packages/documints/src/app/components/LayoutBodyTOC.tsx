import { type FC, type MouseEventHandler, useCallback, useId, useMemo, useState } from "react";
import { flushSync } from "react-dom";

import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeLayout,
  makeRem,
  makeReset,
  makeResponsive,
  makeSpace
} from "@documints/tokens";
import { css } from "@linaria/core";
import type { Toc as TableOfContents } from "@stefanprobst/rehype-extract-toc";

import { IconChevronDown } from "./LayoutIcons.js";
import { LayoutTextOverline } from "./LayoutTextOverline.js";

/**
 * Its own column from "desktop". Below that it sits above the page as a
 * collapsed "On this page" box - the content column is too narrow to share.
 */
const layoutBodyStyles = css`
  grid-area: layout-toc;
  min-width: 0;
  background: ${makeColor("background")};

  ${makeResponsive({ to: "desktop" })} {
    & > div {
      margin: ${makeRem(16)} ${makeRem(16)} 0;
      border: ${makeRem(1)} solid ${makeColor("neutral-100")};
      border-radius: ${makeRem(8)};
    }
  }

  ${makeResponsive({ from: "tablet", to: "desktop" })} {
    & > div {
      margin: ${makeRem(24)} ${makeRem(32)} 0;
    }
  }

  ${makeResponsive({ from: "desktop" })} {
    & > div {
      padding: ${makeRem(32)};
      position: sticky;
      top: ${makeLayout("header-height")};

      &:before {
        content: "";
        display: block;
        left: 0;
        position: absolute;
        top: ${makeRem(32)};
        bottom: ${makeRem(32)};
        width: ${makeRem(1)};
        border-left: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.5 })};
      }
    }
  }
`;

const toggleStyles = css`
  ${makeReset("button")};
  display: flex;
  align-items: center;
  gap: ${makeRem(8)};
  width: 100%;
  height: ${makeRem(44)};
  padding: 0 ${makeRem(16)};
  font-family: ${makeFontFamily("sans")};
  font-size: ${makeRem(14)};
  font-weight: ${makeFontWeight("semi-bold")};
  color: ${makeColor("neutral-800")};
  cursor: pointer;

  & > svg {
    margin-left: auto;
    transition: transform 0.15s ease-in-out;
  }

  &[aria-expanded="true"] > svg {
    transform: rotate(180deg);
  }

  ${makeResponsive({ from: "desktop" })} {
    display: none;
  }
`;

const contentStyles = css`
  ${makeResponsive({ to: "desktop" })} {
    padding: 0 ${makeRem(16)} ${makeRem(4)};

    &:not([data-open]) {
      display: none;
    }

    /* the toggle already says "On this page" */
    & > :first-child {
      display: none;
    }
  }
`;

const ulStyles = css`
  ${makeReset("ul")};

  & ul {
    padding-left: ${makeRem(16)};
  }

  li {
    a {
      ${makeReset("anchor")};
      display: flex;
      align-items: center;
      height: ${makeRem(32)};
      color: ${makeColor("neutral")};
      transition: all 0.15s ease-in-out;
      font-size: ${makeRem(14)};

      &:not(.active) {
        &:hover {
          color: ${makeColor("secondary")};
          text-decoration: underline;
        }
      }

      &.active {
        color: ${makeColor("secondary")};
        font-weight: ${makeFontWeight("semi-bold")};
      }
    }
  }
`;

const overlineStyles = css`
  margin-bottom: ${makeRem(16)};
`;

const editLinkStyles = css`
  ${makeReset("anchor")};
  display: block;
  font-size: ${makeRem(13)};
  color: ${makeColor("neutral")};
  font-family: ${makeFontFamily("sans")};
  font-weight: ${makeFontWeight("medium")};
  margin-top: 0;

  &:hover {
    color: ${makeColor("secondary")};
    text-decoration: underline;
  }
`;

const actionButtonStyles = css`
  ${makeReset("button")};
  display: block;
  font-size: ${makeRem(13)};
  color: ${makeColor("neutral")};
  font-family: ${makeFontFamily("sans")};
  font-weight: ${makeFontWeight("medium")};
  margin-top: 0;
  cursor: pointer;

  &:hover:not(:disabled) {
    color: ${makeColor("secondary")};
    text-decoration: underline;
  }

  &:disabled {
    cursor: default;
  }
`;

const sectionStyles = css`
  border-top: 1px solid ${makeColor("neutral-200")};
  margin-top: ${makeSpace(16)};
  padding: ${makeSpace(16)} 0;
`;

export function ContentsNode({ tableOfContents }: { tableOfContents: TableOfContents }) {
  const handleClick = useCallback<MouseEventHandler<HTMLAnchorElement>>((e) => {
    e.preventDefault();
    const anchorHash = e.currentTarget.hash;
    window.history.replaceState(null, "", anchorHash);
    // get the heading with the ID of hash
    const headingWithIdOfAnchorHash = document.getElementById(
      decodeURIComponent(anchorHash.slice(1))
    );
    // Lands below the sticky header (and breadcrumb or collapsed sidebar
    // bar) by the heading's scroll-margin-top - see LayoutBodyMain.
    headingWithIdOfAnchorHash?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, []);

  return tableOfContents.map((toc, i) => {
    if (toc.depth > 3) return null;
    const tocChildren = toc.children ?? [];
    return (
      <li key={toc.id}>
        <a href={`#${toc.id}`} onClick={handleClick} className="contents-link">
          {toc.value}
        </a>
        {tocChildren.length > 0 && (
          <ul key={`group-${toc.depth}-${i}`}>
            <ContentsNode tableOfContents={tocChildren} />
          </ul>
        )}
      </li>
    );
  });
}

export type LayoutBodyTOCProps = {
  tableOfContents: TableOfContents | null;
  editHref?: string;
  markdownHref?: string;
};

export const LayoutBodyTOC: FC<LayoutBodyTOCProps> = ({
  tableOfContents,
  editHref,
  markdownHref
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  // Collapses the box (below "desktop") before a link's own click handler
  // measures where to scroll - collapsing after would shift the target. Runs
  // in the capture phase, ahead of that handler.
  const closeOnLink = useCallback<MouseEventHandler<HTMLDivElement>>((event) => {
    if ((event.target as Element).closest("a")) flushSync(() => setIsOpen(false));
  }, []);

  return (
    <article className={layoutBodyStyles}>
      <div>
        <button
          type="button"
          className={toggleStyles}
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        >
          On this page
          <IconChevronDown />
        </button>
        <div
          id={contentId}
          className={contentStyles}
          data-open={isOpen || undefined}
          onClickCapture={closeOnLink}
        >
          {useMemo(
            () => (
              <LayoutTextOverline className={overlineStyles}>on this page</LayoutTextOverline>
            ),
            []
          )}
          <ul className={ulStyles}>
            <ContentsNode tableOfContents={tableOfContents?.[0]?.children ?? []} />
          </ul>
          <div className={sectionStyles}>
            {markdownHref && (
              <a href={markdownHref} className={editLinkStyles} target="_blank" rel="noreferrer">
                View as Markdown
              </a>
            )}
            {markdownHref && (
              <button
                type="button"
                className={actionButtonStyles}
                data-copy-markdown-href={markdownHref}
              >
                Copy as Markdown
              </button>
            )}
            {markdownHref && (
              <button
                type="button"
                className={actionButtonStyles}
                data-open-in-ai="chatgpt"
                data-markdown-href={markdownHref}
              >
                Open in ChatGPT
              </button>
            )}
            {markdownHref && (
              <button
                type="button"
                className={actionButtonStyles}
                data-open-in-ai="claude"
                data-markdown-href={markdownHref}
              >
                Open in Claude
              </button>
            )}
            {editHref && (
              <a href={editHref} className={editLinkStyles} target="_blank" rel="noreferrer">
                Edit this page
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
