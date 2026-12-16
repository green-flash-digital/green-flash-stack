import type { LogLevel } from "@keylinejs/core/node";
import { bootstrap, ensureCoreDependency, Keyline } from "@keylinejs/core/node";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "init",
  description:
    "Creates .keyline/tokens.json, then builds every built-in util into .keyline/_generated/",
  options: {
    "skip-install": {
      type: "boolean",
      description: "Don't add @keylinejs/core to package.json; print the command instead"
    },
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
    for (const file of created) console.log(`Created .keyline/${file}`);
    for (const file of skipped) console.log(`Kept existing .keyline/${file}`);

    // Generated files import @keylinejs/core, so the app needs it.
    const core = ensureCoreDependency(process.cwd(), { install: !options["skip-install"] });
    if (core.status === "installed") console.log(`Added @keylinejs/core (${core.command})`);
    if (core.status === "skipped" || core.status === "failed") {
      const why =
        core.status === "failed"
          ? `Couldn't add @keylinejs/core (${core.reason})`
          : `Didn't add @keylinejs/core (${core.reason})`;
      console.log(`${why}. Run:\n  ${core.command}`);
    }

    const ok = await new Keyline({ logLevel: options["log-level"] as LogLevel }).build();
    if (!ok) {
      process.exitCode = 1;
      return;
    }
    console.log(
      "Next: import .keyline/_generated/root.css once, and import utils from .keyline/_generated/index.js. Add your own with `keyline add util <name>`."
    );
  }
});
