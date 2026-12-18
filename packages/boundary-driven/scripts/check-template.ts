/**
 * Does `boundary-driven create` still produce an app that passes its own
 * check, typechecks and builds?
 *
 *   yarn workspace boundary-driven check:template   (after `yarn build`)
 *
 * In a temp folder (the repo is never touched):
 *   1. `yarn pack` the CLI and @boundary-driven/core, as they'd be published
 *   2. install both tarballs into a blank npm project and run
 *      `boundary-driven create app` with the installed CLI
 *   3. point the app's two boundary-driven dependencies at the tarballs
 *      (they may not be on npm yet), then `npm install`
 *   4. `npm run check`, `tsc --noEmit` and `vite build` in the app
 *   5. plant an upward import and make sure `npm run check` fails on it
 *
 * Exits non-zero on the first failure. Set KEEP=1 to keep the temp folder.
 */
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const cli = path.resolve(import.meta.dirname, "..");
const core = path.resolve(cli, "../boundary-driven-core");
const temp = mkdtempSync(path.join(tmpdir(), "template-check-"));
const runner = path.join(temp, "runner");
const app = path.join(temp, "app");

const step = (text: string) => console.log(`\n▸ ${text}`);

function finish(code: number): never {
  if (process.env.KEEP) console.log(`\nKept ${temp}`);
  else rmSync(temp, { recursive: true, force: true });
  process.exit(code);
}

function fail(text: string): never {
  console.error(`\n✖ ${text}`);
  return finish(1);
}

/** Runs a command, failing with its last 30 lines of output if it exits non-zero. */
function run(cmd: string, args: string[], cwd: string): string {
  try {
    return execFileSync(cmd, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 64 * 1024 * 1024
    });
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string };
    const output = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim().split("\n").slice(-30).join("\n");
    return fail(
      `${cmd} ${args.join(" ")} (in ${path.relative(temp, cwd) || cwd}) failed:\n${output}`
    );
  }
}

/** Runs a command that should fail, and returns its output. */
function runExpectingFailure(cmd: string, args: string[], cwd: string): string {
  try {
    execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string };
    return `${e.stdout ?? ""}${e.stderr ?? ""}`;
  }
  return fail(`${cmd} ${args.join(" ")} passed, but it should have failed`);
}

const npmQuiet = ["--no-audit", "--no-fund", "--loglevel=error"];

// ---- 1. pack -------------------------------------------------------------------

step("Packing the CLI and @boundary-driven/core");
const coreTgz = path.join(temp, "core.tgz");
const cliTgz = path.join(temp, "cli.tgz");
run("yarn", ["pack", "--out", coreTgz], core);
run("yarn", ["pack", "--out", cliTgz], cli);

// ---- 2. create -----------------------------------------------------------------

step("Installing the tarballs and running `boundary-driven create app`");
mkdirSync(runner);
writeFileSync(path.join(runner, "package.json"), JSON.stringify({ private: true }));
run("npm", ["install", ...npmQuiet, coreTgz, cliTgz], runner);
run(path.join(runner, "node_modules/.bin/boundary-driven"), ["create", app], runner);

// ---- 3. install ----------------------------------------------------------------

step("Installing the app's dependencies");
const pkgPath = path.join(app, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
  devDependencies: Record<string, string>;
};
for (const name of ["boundary-driven", "@boundary-driven/core"]) {
  if (!pkg.devDependencies[name]) fail(`the template's package.json doesn't depend on ${name}`);
}
pkg.devDependencies["boundary-driven"] = `file:${cliTgz}`;
pkg.devDependencies["@boundary-driven/core"] = `file:${coreTgz}`;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
run("npm", ["install", ...npmQuiet], app);

// ---- 4. check, typecheck, build ------------------------------------------------

step("npm run check");
console.log(`  ${run("npm", ["run", "-s", "check"], app).trim()}`);

step("tsc --noEmit");
run("npx", ["tsc", "--noEmit"], app);

step("vite build");
run("npx", ["vite", "build"], app);

// ---- 5. the check isn't vacuous ------------------------------------------------

step("Planting an upward import (shared/ → features/)");
appendFileSync(
  path.join(app, "src/shared/format/format.date.ts"),
  '\nimport "#features/welcome";\n'
);
const output = runExpectingFailure("npm", ["run", "-s", "check"], app);
if (!output.includes("[layer-direction]"))
  fail(`the check failed, but not on layer-direction:\n${output}`);
console.log("  caught: layer-direction");

console.log(
  "\n✔ The scaffolded app passes its check, typechecks, builds, and its check catches violations."
);
finish(0);
