import type { LogLevel } from "@keylinejs/core/node";
import { Keyline } from "@keylinejs/core/node";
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
    const tokens = new Keyline({
      logLevel: options["log-level"] as LogLevel,
      env: "development",
      autoInit: true,
      dist: options.dist as string | undefined
    });
    await tokens.dev();
  }
});
