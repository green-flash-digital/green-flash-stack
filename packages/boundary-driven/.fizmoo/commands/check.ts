import { resolve } from "node:path";

import { checkArchitecture, formatResult, loadConfig } from "@boundary-driven/core";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "check",
  description:
    "Checks the app's imports against the architecture's rules and exits non-zero on any violation. Reads boundary-driven.config.ts if there is one",
  options: {
    cwd: {
      type: "string",
      description: "The app's folder (the one holding src/ and the config)",
      default: "."
    }
  },
  action: async ({ options }) => {
    const root = resolve(process.cwd(), options.cwd);
    try {
      const result = checkArchitecture(await loadConfig(root));
      const output = formatResult(result);
      if (result.violations.length === 0) {
        console.log(output);
      } else {
        console.error(output);
        process.exitCode = 1;
      }
    } catch (error) {
      console.error((error as Error).message);
      process.exitCode = 1;
    }
  }
});
