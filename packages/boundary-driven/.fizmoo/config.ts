import { command, defineConfig } from "fizmoo";

export default defineConfig({
  name: "boundary-driven",
  description:
    "Scaffolds and checks apps built with Boundary-Driven Architecture: every dependency crosses a boundary, and every boundary has exactly one door",
  commands: [command("./commands/create.ts"), command("./commands/check.ts")]
});
