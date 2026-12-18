import { useCallback, useState, type ReactNode } from "react";

import { css } from "@linaria/core";

import { getTerm } from "#domain/glossary";
import { makeFocusRing, makeFontFamily, makeRadius, makeSemanticColor, makeSpace } from "#tokens";
import { Markdown, type MarkdownLinkRenderer } from "#ui/markdown";
import { Popover } from "#ui/popover";

export type TermProps = {
  termId: string;
  /** The words in the text that link to the term. */
  children: ReactNode;
};

const termCSS = css`
  all: unset;
  cursor: pointer;
  color: inherit;
  font-weight: inherit;
  text-decoration: underline dotted ${makeSemanticColor("layer-domain")} 2px;
  text-underline-offset: 4px;
  border-radius: ${makeRadius("sm")};

  &:hover,
  &[aria-expanded="true"] {
    text-decoration-style: solid;
    background: color-mix(in oklab, ${makeSemanticColor("layer-domain")} 14%, transparent);
  }
  &:focus-visible {
    ${makeFocusRing()};
  }
`;

const bodyCSS = css`
  & > div {
    font-size: 0.875rem;
    line-height: 1.6;
    color: ${makeSemanticColor("text-muted")};
  }
`;

const exampleCSS = css`
  margin: ${makeSpace(12)} 0 0;
  padding: ${makeSpace(8)} ${makeSpace(12)};
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("md")};
  background: ${makeSemanticColor("surface-sunken")};
  font-family: ${makeFontFamily("mono")};
  font-size: 0.75rem;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

/**
 * A word with a definition behind it. Clicking it opens the definition, and
 * terms inside the definition swap the card's content in place, so a reader
 * can follow "wire" to "normalizer" without losing their spot.
 */
export function Term({ termId, children }: TermProps) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const term = openId ? getTerm(openId) : undefined;
  const close = useCallback(() => setOpenId(null), []);

  const renderLink = useCallback<MarkdownLinkRenderer>(
    ({ href, children: text }) =>
      href.startsWith("term:") ? (
        <button type="button" className={termCSS} onClick={() => setOpenId(href.slice(5))}>
          {text}
        </button>
      ) : (
        text
      ),
    []
  );

  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        className={termCSS}
        aria-haspopup="dialog"
        aria-expanded={openId !== null}
        onClick={() => setOpenId((current) => (current ? null : termId))}
      >
        {children}
      </button>
      {term && (
        <Popover anchor={anchor} title={term.name} onClose={close}>
          <div className={bodyCSS}>
            <Markdown renderLink={renderLink}>{term.definition}</Markdown>
          </div>
          {term.example && <pre className={exampleCSS}>{term.example}</pre>}
        </Popover>
      )}
    </>
  );
}
