import { useCallback } from "react";

import { Term } from "#features/glossary";
import { scrollToSection } from "#platform/scroll-spy";
import type { MarkdownLinkRenderer } from "#ui/markdown";

/**
 * The domain turns the file's links into `repo:` and `term:` links. This
 * decides what each one becomes on the page.
 */
export function useLinkRenderer(): MarkdownLinkRenderer {
  return useCallback(({ href, children }) => {
    if (href.startsWith("term:")) return <Term termId={href.slice(5)}>{children}</Term>;
    // Files and folders in the repo: named, not linked, since the site isn't the repo.
    if (href.startsWith("repo:")) return children;
    if (href.startsWith("#")) {
      const id = href.slice(1);
      return (
        <a
          href={href}
          onClick={(event) => {
            event.preventDefault();
            scrollToSection(id);
          }}
        >
          {children}
        </a>
      );
    }
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }, []);
}
