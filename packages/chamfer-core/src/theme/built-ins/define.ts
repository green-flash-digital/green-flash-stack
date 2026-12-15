/**
 * A built-in is ONE object: the tokens it makes from tokens.json (build
 * time), any checks on them, and the util that reads them (runtime).
 */
import type { Diagnostic } from "../../build/types.js";
import type { ChamferConfig } from "../../schemas/schema.js";
import type { Scale } from "../theme.js";

export type BuiltInInput = {
  config: ChamferConfig;
  /** Tokens of the built-ins resolved before this one (built-ins run in order). */
  tokens: Readonly<Record<string, Scale>>;
};

export type BuiltIn<NS extends string, U> = {
  /** The token namespace this built-in owns. Leave out for a util with no tokens. */
  namespace?: NS;
  /** Build time: tokens.json → this namespace's values. May import heavy code lazily. */
  tokens?: (input: BuiltInInput) => Scale | Promise<Scale>;
  /** Build time: problems with this namespace's part of tokens.json. */
  check?: (input: BuiltInInput) => Diagnostic[];
  /** Runtime: the util, as a shareable extension (`theme.use(x.util())`). */
  util: U;
};

export function defineBuiltIn<const NS extends string = never, U = unknown>(
  builtIn: BuiltIn<NS, U>
): BuiltIn<NS, U> {
  return builtIn;
}
