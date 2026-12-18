import { css } from "@linaria/core";

import type { Section } from "#domain/manifesto";
import { scrollToSection } from "#platform/scroll-spy";
import {
  makeFontWeight,
  makeRadius,
  makeResponsive,
  makeSemanticColor,
  makeSpace,
  makeText,
  makeTransition
} from "#tokens";
import { Markdown } from "#ui/markdown";

const tocCSS = css`
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 1px;
  }

  a {
    ${makeText("caption")};
    display: block;
    padding: ${makeSpace(4)} ${makeSpace(12)};
    border-radius: ${makeRadius("sm")};
    color: ${makeSemanticColor("text-muted")};
    text-decoration: none;
    border-left: 2px solid transparent;
    transition: ${makeTransition(
      ["color", "border-color", "background-color"],
      "fast",
      "standard"
    )};

    &:hover {
      color: ${makeSemanticColor("text")};
      background: ${makeSemanticColor("surface-sunken")};
    }

    &[aria-current="true"] {
      color: ${makeSemanticColor("text")};
      font-weight: ${makeFontWeight("medium")};
      border-left-color: ${makeSemanticColor("interactive")};
      border-radius: 0 ${makeRadius("sm")} ${makeRadius("sm")} 0;
    }

    code {
      font-family: inherit;
    }
  }

  ${makeResponsive({ to: "laptop" })} {
    display: none;
  }
`;

export function ManifestoToc({
  sections,
  activeId
}: {
  sections: Section[];
  activeId: string | null;
}) {
  return (
    <nav className={tocCSS} aria-label="Sections">
      <ol>
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={section.id === activeId ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(section.id);
              }}
            >
              <Markdown inline>{section.title}</Markdown>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
