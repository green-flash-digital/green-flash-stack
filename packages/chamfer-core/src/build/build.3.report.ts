/**
 * Build stage 3: report.
 *
 * Prints every diagnostic from the compile stage and decides whether the
 * build may continue to the write stage. Any error stops the build, so
 * nothing is written.
 */
import type { Diagnostic } from "./build.2.compile.js";

/** The logging methods this stage needs (satisfied by `Isoscribe`). */
export type DiagnosticLogger = {
  error(message: string): void;
  warn(message: string): void;
};

/** Formats one diagnostic as a single log line, e.g. "makeTest › baseFontSize: Token …". */
export function formatDiagnostic(diagnostic: Diagnostic): string {
  const where = [diagnostic.template, diagnostic.path].filter(Boolean).join(" › ");
  return where ? `${where}: ${diagnostic.message}` : diagnostic.message;
}

/**
 * Logs each diagnostic at its level. Returns the number of errors; the
 * build should stop when it's greater than zero.
 */
export function reportDiagnostics(diagnostics: Diagnostic[], log: DiagnosticLogger): number {
  let errors = 0;
  for (const diagnostic of diagnostics) {
    const line = formatDiagnostic(diagnostic);
    if (diagnostic.level === "error") {
      errors++;
      log.error(line);
    } else {
      log.warn(line);
    }
  }
  return errors;
}
