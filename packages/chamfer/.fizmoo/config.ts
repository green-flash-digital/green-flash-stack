import { command, defineConfig } from "fizmoo";

export default defineConfig({
  name: "chamfer",
  description:
    "Typed utils for your design tokens: values in tokens.json, utils in theme.ts, all type-checked",
  commands: [
    command("./commands/init.ts"),
    command("./commands/add.ts", [command("./commands/add/util.ts")]),
    command("./commands/build.ts"),
    command("./commands/dev.ts"),
    command("./commands/studio.ts")
  ]
});
