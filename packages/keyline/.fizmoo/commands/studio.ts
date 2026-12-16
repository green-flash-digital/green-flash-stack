import { defineCommand } from "fizmoo";
import { findKeylineTokensFile } from "@keylinejs/core/node";
import { StudioServer } from "@keylinejs/studio/server";

export default defineCommand({
  name: "studio",
  description: "Launches the interactive tokens studio in a local development environment",
  options: {
    port: {
      type: "number",
      alias: "p",
      description: "The port the studio will run from on localhost",
      default: 5700
    }
  },
  action: async ({ options }) => {
    const tokensPath = await findKeylineTokensFile(process.cwd());
    if (!tokensPath) {
      throw new Error('Could not locate ".keyline/tokens.json". Run `keyline init` to create one.');
    }
    const server = new StudioServer({ port: options.port, configPath: tokensPath });
    server.listen();
  }
});
