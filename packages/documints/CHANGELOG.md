# documints

## 0.3.1

### Patch Changes

- a6d0179: Removes the 668px cap on the main content column, so page content fills the space beside the navigation instead of stopping at a fixed width.

## 0.3.0

### Minor Changes

- e9fe670: Add `socialCards`: `documints build` draws a 1200×630 social card for every page (logo, section, title) and adds the `og:image`, `og:url` and `twitter:card` tags that point at it. Needs `siteUrl`. A page can use its own image instead with `image` in its frontmatter.

### Patch Changes

- e9fe670: Each page now renders its title as `og:title` and `twitter:title` too, so a shared link's preview card names the page. Put the site-wide image and the rest of the card's tags in `.documints/head.html`.

## 0.2.0

### Minor Changes

- 072096c: Clearer, quieter `documints build` output:

  - `documints dev` and `documints build` now print `info` and above by default. Debug output (every render and routing step) is off unless you ask for it.
  - Add `--log-level` (`-l`) to `dev` and `build`: `trace`, `debug`, `info`, `warn`, `error` or `fatal`. An unknown level exits with an error listing the valid ones.
  - Add the `DOCUMINTS_LOG_LEVEL` environment variable, for CI. `--log-level` wins when both are set.
  - `documints build` now shows each step as it runs (routes, client bundle, server bundle, prerendering with a live page count, extras and search) with what it produced and how long it took, then the output folder's size and the total time. Warnings print after the steps, and a failed build marks the step that failed.

### Patch Changes

- 072096c: Tidy docs page layout:

  - Fit images to the content column, so large screenshots no longer overflow it.
  - Style links inside tables like links in paragraphs.
  - Give page content a consistent vertical rhythm: list items sit closer than paragraphs (8px, was 32px), headings have more space above than below, and code blocks and tables no longer touch the headings around them.

- 072096c: Make the documints layout responsive, so sites no longer overflow sideways on phones. Below "tablet" the header shows an icon-only search button and moves its links into a menu. Below "laptop" the sidebar becomes a collapsible "Menu" bar, and below "desktop" the table of contents becomes a collapsible "On this page" box. Code blocks and tables now scroll inside themselves instead of widening the page. The `home: true` page renders inside a block wrapper, so a centered root with `margin: 0 auto` stretches to the page width.
- 072096c: Fix the docs sidebar and screenshots:

  - The sidebar now scrolls on its own on laptop-width screens and wider. It was as tall as the page, so a long page list couldn't be scrolled without scrolling the whole page.
  - Give images in docs pages a visible border, so screenshots with white backgrounds no longer blend into the page.

- 072096c: Tighten list spacing on docs pages: list items use 24px lines (paragraphs keep 28px) and a 4px gap, so a list reads as one block.
  - @documints/tokens@0.1.3

## 0.1.2

### Patch Changes

- 7284e43: Published from GitHub Actions with npm trusted publishing (OIDC), so every version carries provenance. `repository` now points at this repo and the package's folder.
- Updated dependencies [7284e43]
  - @documints/tokens@0.1.2
  - fizmoo@0.1.6
  - logarhythm@0.0.3
  - @stratum-ui/react@0.2.1
  - @green-flash/ts-utils@0.2.3

## 0.1.1

### Patch Changes

- Updated dependencies [c04adb1]
- Updated dependencies [c04adb1]
- Updated dependencies [c04adb1]
  - fizmoo@0.1.5
  - @documints/tokens@0.1.1
  - logarhythm@0.0.2
