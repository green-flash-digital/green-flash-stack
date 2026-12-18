import { assertTermsDefined } from "#domain/glossary";
import { slugify } from "#shared/slug";

import { FRONTEND_DIAGRAM, FRONTEND_HIGHLIGHTS } from "./manifesto.diagrams.ts";
import type { Manifesto, Section } from "./manifesto.model.ts";

/**
 * Turns the manifesto's markdown (the "wire" for this app) into the model.
 * This is the only code that reads the raw file, the same way a normalizer
 * is the only code that reads an API's responses.
 */
export function toManifesto(raw: string): Manifesto {
  const markdown = toAppLinks(raw);
  const { title, intro, sections } = splitSections(markdown);
  const diagram = FRONTEND_DIAGRAM;
  const partIds = new Set(diagram.parts.map((p) => p.id));

  // A renamed heading, a typo in the highlight map or an undefined term
  // should fail loudly in development, not quietly stop working.
  assertTermsDefined(markdown, "frontend.md");
  const sectionIds = new Set(sections.map((s) => s.id));
  for (const key of Object.keys(FRONTEND_HIGHLIGHTS)) {
    if (!sectionIds.has(key)) throw new Error(`no section "${key}" to highlight`);
  }
  for (const part of diagram.parts) {
    if (!sectionIds.has(part.sectionId)) {
      throw new Error(`"${part.id}" points at missing section "${part.sectionId}"`);
    }
  }
  for (const ids of Object.values(FRONTEND_HIGHLIGHTS)) {
    for (const id of ids) if (!partIds.has(id)) throw new Error(`unknown diagram part "${id}"`);
  }

  return {
    title,
    intro,
    sections: sections.map((section) => ({
      ...section,
      partIds: FRONTEND_HIGHLIGHTS[section.id] ?? []
    })),
    diagram
  };
}

/** Splits on `##` headings, ignoring any inside fenced code blocks. */
function splitSections(markdown: string) {
  let title = "";
  const intro: string[] = [];
  const sections: Omit<Section, "partIds">[] = [];
  let inFence = false;

  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    const current = sections.at(-1);
    if (!inFence && line.startsWith("# ")) {
      title = line.slice(2).trim();
    } else if (!inFence && line.startsWith("## ")) {
      const heading = line.slice(3).trim();
      sections.push({ id: slugify(heading), title: heading, markdown: "" });
    } else if (current) {
      current.markdown += `${line}\n`;
    } else {
      intro.push(line);
    }
  }

  return {
    title,
    intro: intro.join("\n").trim(),
    sections: sections.map((s) => ({ ...s, markdown: s.markdown.trim() }))
  };
}

/**
 * The file links to other files and folders in the repo with relative paths.
 * Those become `repo:<path>` links, which the page shows as names rather than
 * links, since the site isn't the repo.
 */
function toAppLinks(markdown: string) {
  return markdown.replace(/\]\((?:\.\.?\/)+([^)\s]+)\)/g, "](repo:$1)");
}
