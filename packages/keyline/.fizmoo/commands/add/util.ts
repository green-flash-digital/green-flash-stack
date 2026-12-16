import { defineCommand } from "fizmoo";
import type { LogLevel } from "@keylinejs/core/node";
import { addUtil, Keyline, findKeylineDir } from "@keylinejs/core/node";

export default defineCommand({
  name: "util",
  description:
    "Adds a util: .keyline/utils/<name>.ts (its code) and an empty custom.<name> in tokens.json (its values), then builds",
  args: {
    name: {
      name: "name",
      type: "string",
      description:
        "The util's name, e.g. radius or focus-ring (becomes makeRadius / makeFocusRing)",
      required: true
    }
  },
  options: {
    "log-level": {
      type: "string",
      alias: "l",
      description: "Set the log level",
      default: "info"
    }
  },
  action: async ({ args, options }) => {
    const keylineDir = findKeylineDir(process.cwd());
    if (!keylineDir) {
      console.error("No .keyline/ directory found. Run `keyline init` first.");
      process.exitCode = 1;
      return;
    }
    try {
      const { name, util } = await addUtil(keylineDir, args.name);
      console.log(`Added .keyline/utils/${name}.ts (${util}) and custom.${name} in tokens.json.`);
    } catch (error) {
      console.error((error as Error).message);
      process.exitCode = 1;
      return;
    }
    // Build now, so `Token<"name">` exists for the new file's types.
    const ok = await new Keyline({ logLevel: options["log-level"] as LogLevel }).build();
    if (!ok) process.exitCode = 1;
    else
      console.log(
        "Give it values in tokens.json → custom, then `keyline build` (or `keyline dev`)."
      );
  }
});
