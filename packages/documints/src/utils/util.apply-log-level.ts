import { LOG_SERVER_DEV } from "../server.dev/server-dev.utils.js";
import { LOG_SERVER } from "../server/server.utils.js";
import { LOG_LEVELS, parseLogLevel } from "./util.log-level.js";
import { LOG } from "./util.logger.js";

/**
 * Applies a command's `--log-level` flag. With no flag it changes nothing, so
 * DOCUMINTS_LOG_LEVEL (or the `info` default) still applies. Exits with an
 * error for a value that isn't a level.
 */
export function applyLogLevel(flag: string | undefined): void {
  if (flag === undefined) return;
  const level = parseLogLevel(flag);
  if (!level) {
    console.error(`--log-level "${flag}" isn't a log level. Use one of: ${LOG_LEVELS.join(", ")}.`);
    process.exit(1);
  }
  // Loggers created after this point (the server code a build loads) read it
  // from here; the ones already created are set directly.
  process.env.DOCUMINTS_LOG_LEVEL = level;
  for (const logger of [LOG, LOG_SERVER, LOG_SERVER_DEV]) logger.setLogLevel(level);
}
