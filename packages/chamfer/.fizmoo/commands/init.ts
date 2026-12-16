import type { LogLevel } from "@chamfer-css/core/node";
import { bootstrap, Chamfer } from "@chamfer-css/core/node";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "init",
  description:
    "Creates .chamfer/tokens.json, then builds every built-in util into .chamfer/_generated/",
  options: {
    prefix: {
      type: "string",
      alias: "p",
      description: "Prefix for the CSS variables (--<prefix>-color-primary). Asked for if left out."
    },
    "log-level": {
      type: "string",
      alias: "l",
      description: "Set the log level",
      default: "info"
    }
  },
  action: async ({ options }) => {
    const { created, skipped } = await bootstrap({ prefix: options.prefix as string | undefined });
    for (const file of created) console.log(`Created .chamfer/${file}`);
    for (const file of skipped) console.log(`Kept existing .chamfer/${file}`);

    const ok = await new Chamfer({ logLevel: options["log-level"] as LogLevel }).build();
    if (!ok) {
      process.exitCode = 1;
      return;
    }
    console.log(
      "\nNext: add @chamfer-css/core to your dependencies, import .chamfer/_generated/root.css once, and import utils from .chamfer/_generated/index.js. Add your own with `chamfer add util <name>`."
    );
  }
});
