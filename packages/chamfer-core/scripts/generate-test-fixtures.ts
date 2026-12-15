import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import definition from "../src/__tests__/.chamfer/config.js";
import {
  addUtil,
  Chamfer,
  TokensFileSchema,
  utilFileContents,
  writeProject
} from "../src/Chamfer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tests = path.resolve(__dirname, "../src/__tests__");
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

// Legacy build (template API v1): inline definition
const legacy = new Chamfer({ logLevel: "warn", env: "development", definition, cwd: tests });
if (!(await legacy.build())) process.exit(1);

// The build: found from the working directory, like `chamfer build`
for (const project of ["project", "acme"]) {
  process.chdir(path.resolve(tests, project));
  if (!(await new Chamfer({ logLevel: "warn", env: "development" }).build())) process.exit(1);
}

// Scaffolding: `chamfer init` + `chamfer add util` write what they should
const tmp = await mkdtemp(path.join(os.tmpdir(), "chamfer-scaffold-"));
try {
  const { chamferDir } = await writeProject(tmp, "acme");
  const again = await writeProject(tmp, "acme");
  if (again.skipped[0] !== "tokens.json") fail("writeProject overwrote tokens.json");
  const { name, util, file } = await addUtil(chamferDir, "focus-ring");
  if (name !== "focusRing" || util !== "makeFocusRing") fail(`addUtil named it ${name} / ${util}`);
  const tokens = JSON.parse(await readFile(path.resolve(chamferDir, "tokens.json"), "utf8"));
  if (!TokensFileSchema.safeParse(tokens).success) fail("scaffolded tokens.json doesn't validate");
  if (JSON.stringify(tokens.custom) !== '{"focusRing":{}}')
    fail("addUtil didn't add custom.focusRing");
  if ((await readFile(file, "utf8")) !== utilFileContents("focusRing", "acme")) {
    fail("addUtil wrote an unexpected utils/focusRing.ts");
  }
  for (const [bad, why] of [
    ["focus-ring", "duplicate"],
    ["color", "built-in name"],
    ["rem", "built-in util"],
    ["2x", "not camelCase"]
  ]) {
    const refused = await addUtil(chamferDir, bad).then(
      () => false,
      () => true
    );
    if (!refused) fail(`addUtil accepted "${bad}" (${why})`);
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}
