export type Term = {
  id: string;
  /** How the term is written when it's the title of its own definition. */
  name: string;
  /** One or two sentences of markdown. May link to other terms as `term:<id>`. */
  definition: string;
  /** A one-line illustration, shown as code. */
  example?: string;
};
