import type { LogarhythmLogLevel } from "logarhythm";

export const LOG_LEVELS: LogarhythmLogLevel[] = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
  "fatal"
];

/** The level a value names, or undefined if it isn't one (case doesn't matter). */
export function parseLogLevel(value: string | undefined): LogarhythmLogLevel | undefined {
  const level = value?.toLowerCase();
  return level && (LOG_LEVELS as string[]).includes(level)
    ? (level as LogarhythmLogLevel)
    : undefined;
}

/**
 * The CLI's log level: `info` by default. `--log-level` sets it (see
 * util.apply-log-level.ts), and so does the DOCUMINTS_LOG_LEVEL environment
 * variable, which is what `--log-level` writes to. Reading it from the
 * environment is what reaches every logger, including the server code Vite
 * loads as its own copy of these modules during a build.
 */
export const LOG_LEVEL: LogarhythmLogLevel = (() => {
  const fromEnv = process.env.DOCUMINTS_LOG_LEVEL;
  const level = parseLogLevel(fromEnv);
  if (fromEnv && !level) {
    console.warn(
      `DOCUMINTS_LOG_LEVEL="${fromEnv}" isn't a log level (${LOG_LEVELS.join(", ")}). Using "info".`
    );
  }
  return level ?? "info";
})();
