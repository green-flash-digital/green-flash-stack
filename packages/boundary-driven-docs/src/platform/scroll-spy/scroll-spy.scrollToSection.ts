/**
 * Scrolls a section into view and puts its id in the URL, so the position
 * can be shared. Smooth unless the reader asked for reduced motion.
 */
export function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(history.state, "", `#${id}`);
}

/**
 * The page is rendered after load, so the browser's own jump to `#hash`
 * happens before the section exists. Call this once the sections render.
 */
export function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
}

/** Back to the top, for when the whole page's content changes. */
export function scrollToTop() {
  window.scrollTo({ top: 0 });
  history.replaceState(history.state, "", window.location.pathname + window.location.search);
}
