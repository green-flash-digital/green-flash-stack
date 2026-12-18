/** Plain TypeScript, no React and no business: usable from every layer. */
export function formatDate(iso: string, locale?: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
