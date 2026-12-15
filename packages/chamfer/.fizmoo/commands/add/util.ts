import { addScaleUtil, findChamferDir } from "@chamfer-css/core";
import { defineCommand } from "fizmoo";

export default defineCommand({
  name: "util",
  description:
    "Adds a named scale: an empty scales.<name> in tokens.json (values, for Studio) and make<Name> in theme.ts",
  args: {
    name: {
      name: "name",
      type: "string",
      description:
        "The scale's name, e.g. radius or focus-ring (becomes makeRadius / makeFocusRing)",
      required: true
    }
  },
  action: async ({ args }) => {
    const chamferDir = findChamferDir(process.cwd());
    if (!chamferDir) {
      console.error("No .chamfer/ directory found. Run `chamfer init` first.");
      process.exitCode = 1;
      return;
    }
    try {
      const { namespace, utilName } = await addScaleUtil(chamferDir, args.name);
      console.log(`Added ${utilName} to theme.ts and scales.${namespace} to tokens.json.`);
      console.log("Give it values in tokens.json (or Studio), then run `chamfer build`.");
    } catch (error) {
      console.error((error as Error).message);
      process.exitCode = 1;
    }
  }
});
