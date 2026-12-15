/** Types shared by every build step (and by the legacy build). */

export type Diagnostic = {
  level: "error" | "warning";
  /** Stable identifier, e.g. "duplicate-token". */
  code: string;
  message: string;
  /** Where the problem is, e.g. "scales.radius.sm" or "font.weights". */
  path?: string;
  /** The template that reported or caused the problem (legacy build). */
  template?: string;
};

export type CompiledFile = {
  /** Path relative to the `.chamfer/` directory, e.g. "_generated/root.css". */
  path: string;
  contents: string;
};

export type CompileResult = {
  /** Empty when there are errors: nothing should be written. */
  files: CompiledFile[];
  diagnostics: Diagnostic[];
  /** True when no diagnostic is an error. */
  ok: boolean;
};
