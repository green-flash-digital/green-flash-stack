import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

import ts from "typescript";

import { ALLOWED, LAYERS, UNIT_LAYERS } from "./config.js";
import type { Layer, ResolvedConfig } from "./config.js";

export type Rule =
  | "unit-barrel"
  | "nested-barrel"
  | "barrel-only"
  | "no-relative-escape"
  | "unknown-import"
  | "layer-direction"
  | "plain-ts"
  | "no-wire-types"
  | "feature-exports"
  | "restricted-package"
  | "restricted-import"
  | "no-cycles";

export type Violation = {
  /** Relative to the config's root. */
  file: string;
  /** 1-based; 0 when the violation is about a file or folder as a whole. */
  line: number;
  rule: Rule;
  message: string;
};

export type CheckResult = {
  files: number;
  units: number;
  violations: Violation[];
};

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(ts|tsx)$/.test(name) && !name.endsWith(".d.ts") ? [path] : [];
  });
}

/**
 * Real imports and re-exports, found by TypeScript's own scanner rather than
 * a regex, so an import written inside a string (a code example, say) isn't
 * mistaken for one.
 */
export function importsOf(source: string): { specifier: string; line: number }[] {
  return ts.preProcessFile(source, true, true).importedFiles.map(({ fileName, pos }) => ({
    specifier: fileName,
    line: source.slice(0, pos).split("\n").length
  }));
}

/** Checks every rule against the app at `config.src`. Never throws on a violation. */
export function checkArchitecture(config: ResolvedConfig): CheckResult {
  const { src, root } = config;
  const violations: Violation[] = [];
  const report = (file: string, line: number, rule: Rule, message: string) =>
    violations.push({ file: relative(root, file), line, rule, message });

  if (!existsSync(src)) {
    throw new Error(`no source folder at ${src}`);
  }

  /** `{ layer, unit }` for a file under src/. Routes is one big unit. */
  const locate = (file: string): { layer: Layer; unit: string } | null => {
    const [layer, unit] = relative(src, file).split(sep);
    if (!LAYERS.includes(layer as Layer)) return null;
    return { layer: layer as Layer, unit: layer === "routes" ? "routes" : (unit ?? "") };
  };

  const files = walk(src);
  /** unit id ("features/issue-list") → unit ids it imports. */
  const graph = new Map<string, Set<string>>();

  // 1. Every unit has a barrel at its root, and only there.
  for (const layer of UNIT_LAYERS) {
    const layerDir = join(src, layer);
    if (!existsSync(layerDir)) continue;
    for (const unit of readdirSync(layerDir)) {
      const unitDir = join(layerDir, unit);
      if (!statSync(unitDir).isDirectory()) continue;
      if (!existsSync(join(unitDir, "index.ts"))) {
        report(unitDir, 0, "unit-barrel", `${layer}/${unit} has no index.ts public API`);
      }
      for (const file of walk(unitDir)) {
        if (/[/\\]index\.tsx?$/.test(file) && dirname(file) !== unitDir) {
          report(file, 0, "nested-barrel", "barrels only exist at a unit's root");
        }
      }
    }
  }

  // 2. Every import respects the layer rules.
  for (const file of files) {
    const from = locate(file);
    if (!from) continue;
    const fromId = `${from.layer}/${from.unit}`;
    const source = readFileSync(file, "utf8");

    if ((from.layer === "domain" || from.layer === "shared") && file.endsWith(".tsx")) {
      report(file, 0, "plain-ts", `${from.layer}/ is plain TypeScript: no components`);
    }

    for (const { specifier, line } of importsOf(source)) {
      if (specifier.startsWith(".")) {
        const target = locate(resolve(dirname(file), specifier));
        if (!target || target.layer !== from.layer || target.unit !== from.unit) {
          report(
            file,
            line,
            "no-relative-escape",
            `"${specifier}" leaves ${fromId}; import other units by their # name`
          );
        }
        continue;
      }

      const alias = config.aliases.find((rule) => specifier.startsWith(rule.prefix));
      if (alias) {
        if (!alias.only.includes(from.layer)) {
          report(
            file,
            line,
            "restricted-import",
            `${from.layer}/ can't import "${specifier}": ${alias.why}`
          );
        }
        continue;
      }

      if (specifier.startsWith("#")) {
        const [layerPart, unit, ...rest] = specifier.slice(1).split("/");
        const layer = layerPart as Layer;
        if (!UNIT_LAYERS.includes(layer) || !unit) {
          report(file, line, "unknown-import", `"${specifier}" isn't a unit`);
          continue;
        }
        if (rest.length > 0) {
          report(
            file,
            line,
            "barrel-only",
            `"${specifier}" reaches past the barrel of ${layer}/${unit}`
          );
        }
        if (!ALLOWED[from.layer].includes(layer)) {
          report(
            file,
            line,
            "layer-direction",
            `${from.layer}/ may not import ${layer}/ ("${specifier}")`
          );
        }
        if (from.layer === "domain" && layer === "platform" && unit !== config.dataEngine) {
          report(
            file,
            line,
            "layer-direction",
            `domain/ may only use the data engine (platform/${config.dataEngine}) from platform/`
          );
        }
        if (from.layer === "features" && layer === "domain" && unit === config.wireTypes) {
          report(
            file,
            line,
            "no-wire-types",
            "features never see the wire format; use the domain model"
          );
        }
        const toId = `${layer}/${unit}`;
        if (toId !== fromId && from.layer !== "routes") {
          if (!graph.has(fromId)) graph.set(fromId, new Set());
          graph.get(fromId)!.add(toId);
        }
        continue;
      }

      for (const rule of config.packages) {
        if (rule.match.test(specifier) && !rule.only.includes(from.layer)) {
          report(
            file,
            line,
            "restricted-package",
            `${from.layer}/ can't import "${specifier}": ${rule.why}`
          );
        }
      }
    }
  }

  // 3. Feature barrels export components only: features render each other,
  //    they never reach into each other's hooks or state.
  const featuresDir = join(src, "features");
  for (const unit of existsSync(featuresDir) ? readdirSync(featuresDir) : []) {
    const barrel = join(featuresDir, unit, "index.ts");
    if (!existsSync(barrel)) continue;
    readFileSync(barrel, "utf8")
      .split("\n")
      .forEach((text, i) => {
        if (/^\s*export\s+\*/.test(text)) {
          report(
            barrel,
            i + 1,
            "feature-exports",
            "name each export; `export *` hides what's public"
          );
        }
        const named = text.match(/^\s*export\s+(?:type\s+)?\{([^}]*)\}/);
        if (!named || /^\s*export\s+type\s/.test(text)) return;
        for (const raw of named[1]!.split(",")) {
          const name = raw.trim();
          if (!name || name.startsWith("type ")) continue;
          const exported = name.split(/\s+as\s+/).pop()!;
          if (!/^[A-Z]/.test(exported)) {
            report(
              barrel,
              i + 1,
              "feature-exports",
              `"${exported}" isn't a component; features export components (and their prop types) only`
            );
          }
        }
      });
  }

  // 4. No cycles between units.
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];
  const visit = (node: string) => {
    state.set(node, "visiting");
    stack.push(node);
    for (const next of graph.get(node) ?? []) {
      if (state.get(next) === "visiting") {
        const cycle = [...stack.slice(stack.indexOf(next)), next].join(" → ");
        report(join(src, node), 0, "no-cycles", cycle);
      } else if (!state.has(next)) {
        visit(next);
      }
    }
    stack.pop();
    state.set(node, "done");
  };
  for (const node of graph.keys()) if (!state.has(node)) visit(node);

  const units = new Set([...graph.keys(), ...[...graph.values()].flatMap((s) => [...s])]);
  return { files: files.length, units: units.size, violations };
}

/** The result as terminal lines, one per violation plus a summary. */
export function formatResult(result: CheckResult): string {
  if (result.violations.length === 0) {
    return `✓ architecture: ${result.files} files, ${result.units} units, no violations`;
  }
  const lines = result.violations.map(
    (v) => `✗ ${v.file}${v.line ? `:${v.line}` : ""}  [${v.rule}]  ${v.message}`
  );
  return `${lines.join("\n")}\n\n${result.violations.length} architecture violation(s).`;
}
