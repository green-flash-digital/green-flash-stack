/** Types shared by every build step. */

export type Diagnostic = {
  level: "error" | "warning";
  /** Stable identifier, e.g. "duplicate-token". */
  code: string;
  message: string;
  /** Where the problem is, e.g. "scales.radius.sm" or "font.weights". */
  path?: string;
};

export type CompiledFile = {
  /** Path relative to the `.keyline/` directory, e.g. "_generated/root.css". */
  path: string;
  contents: string;
};

/** What a compile produced, for the CLI's summary. */
export type CompileStats = {
  /** Every util: built-ins and yours. */
  utils: number;
  /** Utils from `.keyline/utils/`. */
  customUtils: number;
  /** CSS custom properties per theme. */
  tokens: number;
  /** Theme names, "default" first. */
  themes: string[];
};

export type CompileResult = {
  /** Empty when there are errors: nothing should be written. */
  files: CompiledFile[];
  diagnostics: Diagnostic[];
  /** True when no diagnostic is an error. */
  ok: boolean;
  /** Set when the compile got as far as running every theme. */
  stats?: CompileStats;
};
