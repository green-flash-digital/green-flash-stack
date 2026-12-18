import type { Term } from "./glossary.model.ts";
import { TERMS } from "./glossary.terms.ts";

const BY_ID = new Map(TERMS.map((term) => [term.id, term]));

/** Matches `](term:<id>)` in markdown. */
const TERM_LINK = /\]\(term:([a-z0-9-]+)\)/g;

export const getTerm = (id: string): Term | undefined => BY_ID.get(id);

/** Every term id a piece of markdown links to. */
export const termLinksIn = (markdown: string): string[] =>
  [...markdown.matchAll(TERM_LINK)].map((match) => match[1]!);

/**
 * Throws on a link to a term that has no definition, in the given markdown
 * and in the glossary itself, so a typo fails the build instead of rendering
 * a dead word.
 */
export function assertTermsDefined(markdown: string, where: string) {
  const sources = [{ text: markdown, where }].concat(
    TERMS.map((term) => ({ text: term.definition, where: `glossary "${term.id}"` }))
  );
  for (const { text, where: source } of sources) {
    for (const id of termLinksIn(text)) {
      if (!BY_ID.has(id)) throw new Error(`${source}: no glossary term "${id}"`);
    }
  }
}
