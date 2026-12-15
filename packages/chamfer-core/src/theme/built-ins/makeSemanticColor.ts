import type { Extension, None, Scale, Tokens } from "../theme.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

/** `makeSemanticColor("interactive")`: a role that switches color with light/dark mode. */
export function semanticColor<T extends Tokens & { semantic: Scale }>(): Extension<
  T,
  None,
  { makeSemanticColor: (role: keyof T["semantic"] & string, options?: OpacityOptions) => string }
> {
  return {
    utils: ({ vars }) => ({
      makeSemanticColor: (role, options) => withOpacity(vars.semantic(role), options?.opacity)
    })
  };
}
