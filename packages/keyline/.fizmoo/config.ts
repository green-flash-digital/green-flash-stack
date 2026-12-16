import { command, defineConfig } from "fizmoo";

export default defineConfig({
  name: "keyline",
  description:
    "Typed utils for your design tokens: values in tokens.json, one file per util, all type-checked",
  commands: [
    command("./commands/init.ts"),
    command("./commands/add.ts", [command("./commands/add/util.ts")]),
    command("./commands/build.ts"),
    command("./commands/dev.ts"),
    command("./commands/studio.ts")
  ]
});
