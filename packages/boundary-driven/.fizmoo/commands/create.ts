import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCommand } from "fizmoo";

/** Shipped next to bin/, so it's two folders up from the built command. */
const TEMPLATE = fileURLToPath(new URL("../../templates/app", import.meta.url));

/** npm drops .gitignore from packages and yarn treats any package.json as a workspace. */
const RENAMES: Record<string, string> = {
  _gitignore: ".gitignore",
  "package.json.tmpl": "package.json"
};

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

export default defineCommand({
  name: "create",
  description:
    "Scaffolds a Vite + React app with the routes, features, domain, platform, ui and shared layers, one example unit in each, and the architecture check wired up",
  args: {
    directory: {
      name: "directory",
      type: "string",
      description: "Where to create the app. Its last segment becomes the package name",
      required: true
    }
  },
  action: async ({ args }) => {
    const target = resolve(process.cwd(), args.directory);
    const name = basename(target);

    if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
      console.error(
        `"${name}" isn't a valid package name: use lowercase letters, digits, ".", "_" and "-"`
      );
      process.exitCode = 1;
      return;
    }
    if (existsSync(target) && readdirSync(target).length > 0) {
      console.error(`${target} already exists and isn't empty`);
      process.exitCode = 1;
      return;
    }

    cpSync(TEMPLATE, target, { recursive: true });
    for (const file of walk(target)) {
      const renamed = RENAMES[basename(file)];
      const path = renamed ? join(file, "..", renamed) : file;
      if (renamed) renameSync(file, path);
      const text = readFileSync(path, "utf8");
      if (text.includes("{{name}}")) writeFileSync(path, text.replaceAll("{{name}}", name));
    }

    const where = relative(process.cwd(), target) || ".";
    console.log(`Created ${name} in ${where}

Next:
  cd ${where}
  npm install
  npm run dev

Check the architecture any time with \`npm run check\`.`);
  }
});
