import type { LogLevel } from "@chamfer-css/core/node";
import { Chamfer } from "@chamfer-css/core/node";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "dev",
  description: "Watches for changes in the configuration and re-builds the tokens",
  options: {
    "log-level": {
      type: "string",
      alias: "l",
      description: "Set the log level",
      default: "info"
    },
    dist: {
      type: "string",
      description:
        "Also compile to JavaScript + types in this directory (for a published tokens package), e.g. --dist dist"
    }
  },
  action: async ({ options }) => {
    const tokens = new Chamfer({
      logLevel: options["log-level"] as LogLevel,
      env: "development",
      autoInit: true,
      dist: options.dist as string | undefined
    });
    await tokens.dev();
  }
});
