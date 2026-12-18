import type { ReactNode } from "react";

import { css } from "@linaria/core";
import type { Element } from "hast";

import { makeFontWeight, makeRadius, makeSemanticColor, makeSpace, makeText } from "#tokens";

type Verdict = "avoid" | "prefer";

const blockCSS = css`
  margin: 0;
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("md")};
  background: ${makeSemanticColor("surface-sunken")};
  overflow: hidden;
  min-width: 0;

  &[data-verdict="avoid"] {
    border-color: ${makeSemanticColor("avoid")};
  }
  &[data-verdict="prefer"] {
    border-color: ${makeSemanticColor("prefer")};
  }

  figcaption {
    ${makeText("caption")};
    font-weight: ${makeFontWeight("semi-bold")};
    padding: ${makeSpace(4)} ${makeSpace(12)};
  }
  &[data-verdict="avoid"] figcaption {
    color: ${makeSemanticColor("avoid")};
    background: color-mix(
      in oklab,
      ${makeSemanticColor("avoid")} 14%,
      ${makeSemanticColor("surface-sunken")}
    );
  }
  &[data-verdict="prefer"] figcaption {
    color: ${makeSemanticColor("prefer")};
    background: color-mix(
      in oklab,
      ${makeSemanticColor("prefer")} 14%,
      ${makeSemanticColor("surface-sunken")}
    );
  }

  pre {
    ${makeText("code")};
    margin: 0;
    padding: ${makeSpace(16)};
    overflow-x: auto;
  }
`;

/**
 * Token colors come from the design system's semantic roles, so code reads
 * correctly in light and dark without a separate highlight.js theme.
 */
export const codeTokensCSS = css`
  .hljs-comment,
  .hljs-quote {
    color: ${makeSemanticColor("text-muted")};
    font-style: italic;
  }
  .hljs-keyword,
  .hljs-selector-tag {
    color: ${makeSemanticColor("layer-features")};
  }
  .hljs-string,
  .hljs-regexp {
    color: ${makeSemanticColor("layer-domain")};
  }
  .hljs-title,
  .hljs-title.function_,
  .hljs-title.class_ {
    color: ${makeSemanticColor("layer-routes")};
  }
  .hljs-type,
  .hljs-built_in {
    color: ${makeSemanticColor("layer-ui")};
  }
  .hljs-number,
  .hljs-literal {
    color: ${makeSemanticColor("layer-platform")};
  }
  .hljs-attr,
  .hljs-property,
  .hljs-meta {
    color: ${makeSemanticColor("layer-shared")};
  }
`;

const VERDICT_LINE = /^\s*(?:\/\/|#)\s*(avoid|prefer)\b.*\n?/i;

type CodeNode = { type: "code"; value: string; data?: { hProperties?: Record<string, unknown> } };
type TreeNode = { type: string; children?: TreeNode[] };

/**
 * Remark plugin: a code block whose first line is `// Avoid` or `// Prefer`
 * (or `#` in shell) is an example. The marker line is removed, and the
 * verdict rides along as `data-verdict` on the `<code>` element.
 */
export function remarkVerdicts() {
  const visit = (node: TreeNode) => {
    if (node.type === "code") {
      const code = node as unknown as CodeNode;
      const match = VERDICT_LINE.exec(code.value);
      if (match) {
        code.value = code.value.slice(match[0].length);
        code.data = {
          ...code.data,
          hProperties: { ...code.data?.hProperties, "data-verdict": match[1]!.toLowerCase() }
        };
      }
    }
    node.children?.forEach(visit);
  };
  return visit;
}

function verdictOf(node: Element | undefined): Verdict | undefined {
  const code = node?.children.find(
    (c): c is Element => c.type === "element" && c.tagName === "code"
  );
  const verdict = code?.properties["dataVerdict"] ?? code?.properties["data-verdict"];
  return verdict === "avoid" || verdict === "prefer" ? verdict : undefined;
}

export function CodeBlock({ node, children }: { node?: Element; children: ReactNode }) {
  const verdict = verdictOf(node);
  return (
    <figure className={blockCSS} data-verdict={verdict}>
      {verdict && <figcaption>{verdict === "avoid" ? "Avoid" : "Prefer"}</figcaption>}
      <pre>{children}</pre>
    </figure>
  );
}
