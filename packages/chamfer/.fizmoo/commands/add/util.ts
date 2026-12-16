import type { LogLevel } from "@chamfer-css/core/node";
import { addUtil, Chamfer, findChamferDir } from "@chamfer-css/core/node";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "util",
  description:
    "Adds a util: .chamfer/utils/<name>.ts (its code) and an empty custom.<name> in tokens.json (its values), then builds",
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
    const chamferDir = findChamferDir(process.cwd());
    if (!chamferDir) {
      console.error("No .chamfer/ directory found. Run `chamfer init` first.");
      process.exitCode = 1;
      return;
    }
    try {
      const { name, util } = await addUtil(chamferDir, args.name);
      console.log(`Added .chamfer/utils/${name}.ts (${util}) and custom.${name} in tokens.json.`);
    } catch (error) {
      console.error((error as Error).message);
      process.exitCode = 1;
      return;
    }
    // Build now, so `Token<"name">` exists for the new file's types.
    const ok = await new Chamfer({ logLevel: options["log-level"] as LogLevel }).build();
    if (!ok) process.exitCode = 1;
    else
      console.log(
        "Give it values in tokens.json → custom, then `chamfer build` (or `chamfer dev`)."
      );
  }
});
