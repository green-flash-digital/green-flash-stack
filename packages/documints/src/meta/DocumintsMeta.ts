/**
 * A minimal stand-in for the (now-deleted) `@buttery/meta` package: collects
 * a page's `<title>` during render so it can be rendered into the SSR HTML
 * shell's `<head>`. Intentionally small - just enough for the title tag that
 * documints' current frontmatter (`title`) provides.
 */
export class DocumintsMeta {
  title = "";

  setTitle(title: string) {
    this.title = title;
  }

  /**
   * The `<title>`, plus the same title as `og:title` / `twitter:title` so a
   * shared link's preview card names the page. Images and the rest of the
   * card's tags are site-wide, so they belong in `.documints/head.html`.
   */
  renderNodesToString(): string {
    if (!this.title) return "";
    const title = escapeHtml(this.title);
    return [
      `<title>${title}</title>`,
      `<meta property="og:title" content="${title}" />`,
      `<meta name="twitter:title" content="${title}" />`
    ].join("\n    ");
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
