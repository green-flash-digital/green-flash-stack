import path from "node:path";
import { fileURLToPath } from "node:url";

import definition from "../src/__tests__/.chamfer/config.js";
import { Chamfer } from "../src/Chamfer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cwd = path.resolve(__dirname, "../src/__tests__");

// Legacy build (template API v1): inline definition
const legacy = new Chamfer({ logLevel: "warn", env: "development", definition, cwd });
if (!(await legacy.build())) process.exit(1);

// Theme build: found from the working directory, like `chamfer build`
process.chdir(path.resolve(__dirname, "../src/__tests__/theme"));
const theme = new Chamfer({ logLevel: "warn", env: "development" });
if (!(await theme.build())) process.exit(1);
