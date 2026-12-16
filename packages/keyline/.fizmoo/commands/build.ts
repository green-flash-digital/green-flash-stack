import type { LogLevel } from "@keylinejs/core/node";
import { Keyline } from "@keylinejs/core/node";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "build",
  description: "Builds keyline tokens based upon the set configuration",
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
      env: "production",
      autoInit: true,
      dist: options.dist as string | undefined
    });
    const ok = await tokens.build();
    if (!ok) process.exitCode = 1;
  }
});
