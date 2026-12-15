import path from "node:path";
import { fileURLToPath } from "node:url";

import definition from "../src/__tests__/.chamfer/config.js";
import { addUtilToThemeSource, Chamfer, themeFileContents } from "../src/Chamfer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cwd = path.resolve(__dirname, "../src/__tests__");

// Legacy build (template API v1): inline definition
const legacy = new Chamfer({ logLevel: "warn", env: "development", definition, cwd });
if (!(await legacy.build())) process.exit(1);

// Theme build: found from the working directory, like `chamfer build`
process.chdir(path.resolve(__dirname, "../src/__tests__/theme"));
const theme = new Chamfer({ logLevel: "warn", env: "development" });
if (!(await theme.build())) process.exit(1);

// Scaffolding: `chamfer add util` edits the starting theme.ts as expected
const edited = addUtilToThemeSource(themeFileContents(), "focusRing");
const expectations = [
  ".use({ utils: ({ vars }) => ({ makeFocusRing: vars.focusRing }) });",
  "  makeVisuallyHidden,\n  makeFocusRing\n} = theme.utils;"
];
for (const expected of expectations) {
  if (!edited?.includes(expected)) {
    console.error(
      `addUtilToThemeSource: expected output to contain:\n${expected}\n\nGot:\n${edited}`
    );
    process.exit(1);
  }
}
