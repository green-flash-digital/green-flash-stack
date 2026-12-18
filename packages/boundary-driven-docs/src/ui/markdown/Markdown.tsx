import { useMemo, type ReactNode } from "react";
import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";

import { css } from "@linaria/core";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import typescript from "highlight.js/lib/languages/typescript";
import rehypeHighlight, { type Options as HighlightOptions } from "rehype-highlight";
import remarkGfm from "remark-gfm";

import { makeFontWeight, makeRadius, makeSemanticColor, makeSpace, makeText } from "#tokens";

import { CodeBlock, codeTokensCSS, remarkVerdicts } from "./CodeBlock.tsx";

/** Only the languages the docs use, so the bundle doesn't carry all of highlight.js. */
const highlight: [typeof rehypeHighlight, HighlightOptions] = [
  rehypeHighlight,
  {
    languages: { typescript, bash, json },
    aliases: { typescript: ["ts", "tsx", "jsx", "js"], bash: ["sh", "shell"] },
    // Fences without a language (folder trees, diagrams) stay plain text.
    detect: false
  }
];

export type MarkdownLinkRenderer = (link: { href: string; children: ReactNode }) => ReactNode;

export type MarkdownProps = {
  children: string;
  /** Render one line of inline markdown (a heading's text) without a paragraph around it. */
  inline?: boolean;
  /** Turns a link into whatever element the app wants. Plain anchors by default. */
  renderLink?: MarkdownLinkRenderer;
};

const proseCSS = css`
  ${makeText("body")};
  max-width: 100%;

  & > * + * {
    margin-top: ${makeSpace(16)};
  }

  h3 {
    ${makeText("heading")};
    margin-top: ${makeSpace(32)};
  }

  ul,
  ol {
    padding-left: ${makeSpace(20)};
    margin-bottom: 0;
  }

  li + li {
    margin-top: ${makeSpace(8)};
  }

  li > p + p {
    margin-top: ${makeSpace(8)};
  }

  strong {
    font-weight: ${makeFontWeight("semi-bold")};
  }

  a {
    color: ${makeSemanticColor("interactive")};
    text-underline-offset: 0.2em;
    text-decoration-thickness: 1px;

    &:hover {
      color: ${makeSemanticColor("interactive-hover")};
    }
  }

  blockquote {
    margin-left: 0;
    margin-right: 0;
    padding: ${makeSpace(12)} ${makeSpace(16)};
    border-left: 3px solid ${makeSemanticColor("border-strong")};
    background: ${makeSemanticColor("surface-sunken")};
    border-radius: 0 ${makeRadius("md")} ${makeRadius("md")} 0;
    color: ${makeSemanticColor("text-muted")};
  }

  :not(pre) > code {
    ${makeText("code")};
    font-size: 0.875em;
    padding: 0.1em 0.35em;
    background: ${makeSemanticColor("surface-sunken")};
    border: 1px solid ${makeSemanticColor("border")};
    border-radius: ${makeRadius("sm")};
    overflow-wrap: anywhere;
  }

  [data-table] {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    ${makeText("caption")};
  }

  th,
  td {
    text-align: left;
    vertical-align: top;
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-bottom: 1px solid ${makeSemanticColor("border")};
  }

  th {
    font-weight: ${makeFontWeight("semi-bold")};
    border-bottom-color: ${makeSemanticColor("border-strong")};
  }
`;

/**
 * Markdown (with GitHub tables) styled as reading text. The only place the
 * app imports a markdown renderer, so swapping it touches this file.
 */
export function Markdown({ children, inline = false, renderLink }: MarkdownProps) {
  // Stable across renders: a new component type for links would remount
  // every link (and lose any state inside one) each time the parent renders.
  const components = useMemo<Components>(
    () => ({
      a: ({ href = "", children: text }) =>
        renderLink ? <>{renderLink({ href, children: text })}</> : <a href={href}>{text}</a>,
      pre: ({ node, children: code }) => <CodeBlock node={node}>{code}</CodeBlock>,
      table: ({ children: rows }) => (
        <div data-table>
          <table>{rows}</table>
        </div>
      ),
      ...(inline ? { p: ({ children: text }) => <>{text}</> } : {})
    }),
    [renderLink, inline]
  );

  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkVerdicts]}
      rehypePlugins={[highlight]}
      components={components}
      // Keep the app's repo: and term: links for renderLink; everything else
      // gets the default sanitizing.
      urlTransform={(url) => (/^(repo|term):/.test(url) ? url : defaultUrlTransform(url))}
    >
      {children}
    </ReactMarkdown>
  );

  return inline ? content : <div className={`${proseCSS} ${codeTokensCSS}`}>{content}</div>;
}
