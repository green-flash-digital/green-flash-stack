/**
 * A heading's anchor, the way GitHub makes them: lowercase, punctuation
 * dropped, spaces turned into hyphens. Matching GitHub means a link like
 * `#shared---generic-helpers` works on GitHub and on the docs site alike.
 */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s_-]/gu, "")
    .replace(/\s/g, "-");
}
