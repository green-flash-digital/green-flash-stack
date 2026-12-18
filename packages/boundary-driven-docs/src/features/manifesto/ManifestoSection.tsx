import { memo, type CSSProperties } from "react";

import { css } from "@linaria/core";

import type { Diagram, Section, Tone } from "#domain/manifesto";
import { makeFontFamily, makeRadius, makeSemanticColor, makeSpace, makeText } from "#tokens";
import { Markdown, type MarkdownLinkRenderer } from "#ui/markdown";

const sectionCSS = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${makeSpace(16)};

  h2 {
    ${makeText("title")};

    code {
      font-family: ${makeFontFamily("mono")};
      font-size: 0.9em;
    }
  }
`;

const chipsCSS = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${makeSpace(4)};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    ${makeText("caption")};
    font-family: ${makeFontFamily("mono")};
    padding: 0 ${makeSpace(8)};
    border-radius: ${makeRadius("full")};
    color: var(--stroke);
    background: var(--tint);
  }
`;

const chipVars = (tone: Tone) =>
  ({
    "--stroke": makeSemanticColor(tone === "external" ? "network" : `layer-${tone}`),
    "--tint": `color-mix(in oklab, ${makeSemanticColor(tone === "external" ? "network" : `layer-${tone}`)} 14%, ${makeSemanticColor("surface")})`
  }) as CSSProperties;

export const ManifestoSection = memo(function ManifestoSection({
  section,
  diagram,
  renderLink
}: {
  section: Section;
  diagram: Diagram;
  renderLink: MarkdownLinkRenderer;
}) {
  // Chips name the layers and the outside systems the section covers, in
  // the diagram's colors. Parts inside a layer are covered by its chip.
  const chips = new Map<string, Tone>();
  for (const id of section.partIds) {
    const part = diagram.parts.find((p) => p.id === id);
    if (part && part.kind !== "chip") chips.set(part.label, part.tone);
  }

  return (
    <section id={section.id} className={sectionCSS} aria-labelledby={`${section.id}-title`}>
      {chips.size > 0 && (
        <ul className={chipsCSS} aria-label="Covers">
          {[...chips].map(([label, tone]) => (
            <li key={label} style={chipVars(tone)}>
              {label}
            </li>
          ))}
        </ul>
      )}
      <h2 id={`${section.id}-title`}>
        <Markdown inline>{section.title}</Markdown>
      </h2>
      <Markdown renderLink={renderLink}>{section.markdown}</Markdown>
    </section>
  );
});
