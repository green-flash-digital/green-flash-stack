/**
 * Would the pending release work for someone installing it from npm?
 *
 *   node scripts/release-check.ts            (or: yarn release:check)
 *
 * In a throwaway copy of the repo (your checkout is never touched):
 *   1. apply the pending changesets (`yarn changeset:version`, as CD does),
 *      and check the lockfile it leaves passes `yarn install --immutable`
 *   2. build the packages being released and the workspace packages they use
 *   3. `yarn pack` each one, exactly what `yarn npm publish` would upload
 *   4. check every tarball: no `workspace:` ranges left, and every file its
 *      main / types / exports / bin point to is inside it
 *   5. `npm install` the tarballs into a blank project and import every entry
 *      point; run each CLI with --help
 *   6. when `keylinejs` (the `keyline` CLI) is released: build a token project with the installed
 *      CLI and bundle an app that uses its utils
 *
 * Exits non-zero on the first failure. Set KEEP=1 to keep the temp folder.
 */
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

type Json = Record<string, unknown>;
type Pkg = {
  name: string;
  version: string;
  private?: boolean;
  main?: string;
  module?: string;
  types?: string;
  bin?: string | Record<string, string>;
  exports?: unknown;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  publishConfig?: { access?: string };
};
type Workspace = { name: string; dir: string; pkg: Pkg };

const root = path.resolve(import.meta.dirname, "..");
const temp = mkdtempSync(path.join(tmpdir(), "release-check-"));
const repo = path.join(temp, "repo");
const packs = path.join(temp, "packs");
const app = path.join(temp, "app");

const problems: string[] = [];
const step = (text: string) => console.log(`\n▸ ${text}`);
const fail = (text: string): never => {
  console.error(`\n✖ ${text}`);
  finish(1);
  throw new Error(text);
};

function run(cmd: string, args: string[], cwd: string, env: Record<string, string> = {}): string {
  try {
    return execFileSync(cmd, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, ...env },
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

function finish(code: number) {
  if (process.env.KEEP) console.log(`\nKept ${temp}`);
  else rmSync(temp, { recursive: true, force: true });
  process.exit(code);
}

// ---- 1. a copy of the working tree, with the changesets applied --------------

step("Copying the working tree (tracked and new files, not ignored ones)");
const files = run("git", ["ls-files", "-co", "--exclude-standard", "-z"], root)
  .split("\0")
  .filter(Boolean);
for (const file of files) {
  const from = path.join(root, file);
  if (!existsSync(from)) continue; // deleted but not yet staged
  mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  cpSync(from, path.join(repo, file));
}
console.log(`  ${files.length} files → ${repo}`);

step("Installing");
run("yarn", ["install"], repo, { YARN_ENABLE_IMMUTABLE_INSTALLS: "false" });

/** Every workspace, read from its package.json now. */
function readWorkspaces(): Map<string, Workspace> {
  const found = new Map<string, Workspace>();
  for (const line of run("yarn", ["workspaces", "list", "--json"], repo).trim().split("\n")) {
    const { name, location } = JSON.parse(line) as { name: string; location: string };
    const dir = path.join(repo, location);
    found.set(name, {
      name,
      dir,
      pkg: JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as Pkg
    });
  }
  return found;
}

// The copy has no git history, which `changeset status` needs, so the release
// is read off the versions `changeset version` changes.
step("Applying the pending changesets (yarn changeset:version, as CD runs it)");
const before = readWorkspaces();
run("yarn", ["changeset:version"], repo);
// CD installs with --immutable after merging the Version Packages PR: the
// lockfile changeset:version left must already match.
run("yarn", ["install", "--immutable"], repo, { YARN_ENABLE_IMMUTABLE_INSTALLS: "true" });
const workspaces = readWorkspaces();
const releases = [...workspaces.values()]
  .filter((ws) => before.get(ws.name)?.pkg.version !== ws.pkg.version)
  .map((ws) => ({ name: ws.name, from: before.get(ws.name)?.pkg.version, to: ws.pkg.version }));
if (releases.length === 0) {
  console.log("  No changesets: nothing would be released.");
  finish(0);
}
for (const r of releases) console.log(`  ${r.name} ${r.from} → ${r.to}`);

// npm publishes a scoped package (@scope/name) as private unless it says
// otherwise, and private packages need a paid plan: the publish fails with
// "402 Payment Required". `yarn release` publishes every public workspace.
const restricted = [...workspaces.values()]
  .filter((ws) => !ws.pkg.private && ws.name.startsWith("@"))
  .filter((ws) => ws.pkg.publishConfig?.access !== "public")
  .map((ws) => ws.name);
if (restricted.length) {
  fail(
    `Scoped packages npm would publish as private (402 Payment Required). Add "publishConfig": { "access": "public" } to:\n  ${restricted.join("\n  ")}`
  );
}

// ---- 2. what gets published ---------------------------------------------------

/** Is `name@version` on npm already? */
const onNpm = (name: string, version: string) => {
  try {
    execFileSync("npm", ["view", `${name}@${version}`, "version"], { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
};

/** The `workspace:` ranges `name@version` was published with, if any: a plain `npm publish` leaves them in, and nobody can install it then. */
const publishedWorkspaceRanges = (name: string, version: string) => {
  const manifest = JSON.parse(
    execFileSync("npm", ["view", `${name}@${version}`, "--json"], {
      encoding: "utf8",
      stdio: "pipe"
    })
  ) as Record<string, Record<string, string> | undefined>;
  return [manifest.dependencies, manifest.peerDependencies, manifest.optionalDependencies]
    .flatMap((deps) => Object.entries(deps ?? {}))
    .filter(([, range]) => range.startsWith("workspace:"))
    .map(([dep, range]) => `${dep}@${range}`);
};

/**
 * The released packages, and the workspace packages they use that aren't on
 * npm at their version: those go out with this release too. Ones that are on
 * npm install from it, as they would for anyone.
 */
const toPack = new Set<string>();
const fromNpm = new Set<string>();
const visit = (name: string, isReleased: boolean) => {
  const ws = workspaces.get(name);
  if (!ws || toPack.has(name) || fromNpm.has(name)) return;
  if (ws.pkg.private) {
    fail(`${name} is ${isReleased ? "released" : "used by a released package"} but private`);
  }
  if (!isReleased && onNpm(name, ws.pkg.version)) {
    const broken = publishedWorkspaceRanges(name, ws.pkg.version);
    if (broken.length) {
      fail(
        `${name}@${ws.pkg.version} on npm depends on ${broken.join(", ")}, which npm can't install. ` +
          `Add a changeset that bumps ${name} so this release republishes it.`
      );
    }
    fromNpm.add(name);
    return;
  }
  toPack.add(name);
  const deps = {
    ...ws.pkg.dependencies,
    ...ws.pkg.peerDependencies,
    ...ws.pkg.optionalDependencies
  };
  for (const dep of Object.keys(deps)) if (workspaces.has(dep)) visit(dep, false);
};
for (const r of releases) if (!workspaces.get(r.name)?.pkg.private) visit(r.name, true);
const released = new Set(releases.map((r) => r.name).filter((n) => toPack.has(n)));
const extra = [...toPack].filter((n) => !released.has(n));
if (extra.length) {
  console.log(
    `\n  Not on npm, so they go out too (released packages use them): ${extra.join(", ")}`
  );
}
if (fromNpm.size) console.log(`  From npm, already published: ${[...fromNpm].join(", ")}`);

step("Building them (turbo, with their dependencies)");
run("yarn", ["turbo", "run", "build", ...[...toPack].map((n) => `--filter=${n}...`)], repo);

// ---- 3 & 4. pack and inspect ----------------------------------------------------

step("Packing and checking each tarball");
mkdirSync(packs, { recursive: true });

/** Every file path an `exports` map points to, with the subpath it's under. */
function exportTargets(exports: unknown, subpath = "."): { subpath: string; target: string }[] {
  if (typeof exports === "string") return [{ subpath, target: exports }];
  if (!exports || typeof exports !== "object") return [];
  return Object.entries(exports as Json).flatMap(([key, value]) =>
    key.startsWith(".") ? exportTargets(value, key) : exportTargets(value, subpath)
  );
}

const tarballs: string[] = [];
for (const name of toPack) {
  const ws = workspaces.get(name)!;
  const file = path.join(packs, `${name.replace("@", "").replace("/", "-")}.tgz`);
  run("yarn", ["pack", "--out", file], ws.dir);
  tarballs.push(file);

  const unpacked = path.join(temp, "unpacked", name);
  mkdirSync(unpacked, { recursive: true });
  run("tar", ["-xzf", file, "-C", unpacked], temp);
  const dir = path.join(unpacked, "package");
  const packed = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as Pkg;

  for (const field of ["dependencies", "peerDependencies", "optionalDependencies"] as const) {
    for (const [dep, range] of Object.entries(packed[field] ?? {})) {
      if (range.startsWith("workspace:"))
        problems.push(`${name}: ${field}.${dep} is still "${range}"`);
    }
  }
  const entries = [
    packed.main,
    packed.module,
    packed.types,
    ...(typeof packed.bin === "string" ? [packed.bin] : Object.values(packed.bin ?? {})),
    ...exportTargets(packed.exports).map((t) => t.target)
  ].filter((t): t is string => typeof t === "string" && !t.includes("*"));
  for (const entry of entries) {
    if (!existsSync(path.join(dir, entry))) problems.push(`${name}: ${entry} isn't in the package`);
  }
  console.log(`  ${name}@${packed.version}: ${entries.length} entry files checked`);
}
if (problems.length) fail(`The packages aren't publishable:\n  ${problems.join("\n  ")}`);

// ---- 5. install and use -------------------------------------------------------

step("Installing the tarballs into a blank project with npm");
mkdirSync(app, { recursive: true });
writeFileSync(
  path.join(app, "package.json"),
  JSON.stringify({ name: "release-check-app", private: true, type: "module" }, null, 2)
);
run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", ...tarballs], app);

step("Importing every entry point of the released packages");
for (const name of released) {
  const packed = JSON.parse(
    readFileSync(path.join(app, "node_modules", name, "package.json"), "utf8")
  ) as Pkg;
  // subpath → its target files (a conditional export has several)
  const targets = new Map<string, string[]>();
  if (packed.exports) {
    for (const { subpath, target } of exportTargets(packed.exports)) {
      if (!subpath.includes("*")) targets.set(subpath, [...(targets.get(subpath) ?? []), target]);
    }
  } else if (packed.main) {
    targets.set(".", [packed.main]);
  }
  for (const [subpath, files] of targets) {
    const specifier = subpath === "." ? name : `${name}${subpath.slice(1)}`;
    const quoted = JSON.stringify(specifier);
    // JSON imports with its attribute; CSS is for bundlers, so it only has to resolve.
    const code = files.some((f) => f.endsWith(".json"))
      ? `await import(${quoted}, { with: { type: "json" } })`
      : files.some((f) => f.endsWith(".css"))
        ? `import.meta.resolve(${quoted})`
        : `await import(${quoted})`;
    run("node", ["--input-type=module", "-e", code], app);
    console.log(`  import ${specifier}`);
  }
  for (const bin of typeof packed.bin === "string"
    ? [name.split("/").pop()!]
    : Object.keys(packed.bin ?? {})) {
    run("npx", ["--no-install", bin, "--help"], app);
    console.log(`  ${bin} --help`);
  }
}

if (released.has("keylinejs")) {
  step("Using it: keyline init and build, then bundle an app with the generated utils");
  run("npx", ["--no-install", "keyline", "init", "--prefix", "demo"], app);
  run("npx", ["--no-install", "keyline", "build"], app);
  writeFileSync(
    path.join(app, "main.ts"),
    `import { makeSpace } from "./.keyline/_generated/index.ts";\nconsole.log(makeSpace(16));\n`
  );
  run(
    "npx",
    [
      "--no-install",
      "esbuild",
      "main.ts",
      "--bundle",
      "--platform=node",
      "--format=esm",
      "--outfile=out.js"
    ],
    app
  );
  const output = run("node", ["out.js"], app).trim();
  if (!output.startsWith("var(--demo-space-"))
    fail(`The app printed ${JSON.stringify(output)}, not a space variable`);
  console.log(`  makeSpace(16) → ${output}`);
}

// ---- 6. what else `yarn release` would publish ---------------------------------

step("Checking npm for public packages whose version isn't published yet");
// `yarn release` publishes every non-private workspace whose version isn't on
// npm, changeset or not. Anything listed here goes out with this release.
const surprises: string[] = [];
for (const ws of workspaces.values()) {
  if (ws.pkg.private) continue;
  if (!toPack.has(ws.name) && !onNpm(ws.name, ws.pkg.version)) {
    surprises.push(`${ws.name}@${ws.pkg.version}`);
  }
}
if (surprises.length) {
  console.log(
    `  ⚠ Not on npm, so \`yarn release\` would publish these too (mark them "private": true to hold them back):\n    ${surprises.join("\n    ")}`
  );
} else console.log("  None: only the released packages would go out.");

console.log(
  `\n✔ ${released.size} package(s) would release, install and work (${readdirSync(packs).length} packed).`
);
finish(0);
