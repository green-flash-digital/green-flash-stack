import { useEffect, useMemo } from "react";

import { css } from "@linaria/core";

import { getManifesto } from "#domain/manifesto";
import { LayerDiagram } from "#features/layer-diagram";
import { scrollToHash, scrollToSection, useActiveSection } from "#platform/scroll-spy";
import {
  makeLayer,
  makeLayout,
  makeResponsive,
  makeSemanticColor,
  makeSpace,
  makeText
} from "#tokens";
import { Markdown } from "#ui/markdown";

import { useLinkRenderer } from "./manifesto.useLinkRenderer.tsx";
import { ManifestoHero } from "./ManifestoHero.tsx";
import { ManifestoSection } from "./ManifestoSection.tsx";
import { ManifestoToc } from "./ManifestoToc.tsx";

const gridCSS = css`
  display: grid;
  /* The diagram scales with the screen up to its full size, the contents
     sit on the far right, and the reading column takes everything else.
     Below desktop the contents move under the diagram. */
  grid-template-columns:
    clamp(400px, 34vw, ${makeLayout("diagram-width")}) minmax(0, 1fr)
    ${makeLayout("toc-width")};
  gap: clamp(${makeSpace(32)}, 3.5vw, ${makeSpace(64)});
  align-items: start;

  ${makeResponsive({ to: "desktop" })} {
    grid-template-columns: clamp(400px, 38vw, ${makeLayout("diagram-width")}) minmax(0, 1fr);
  }

  ${makeResponsive({ to: "laptop" })} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${makeSpace(32)};
  }
`;

const asideCSS = css`
  position: sticky;
  top: calc(${makeLayout("header-height")} + ${makeSpace(24)});
  z-index: ${makeLayer("sticky")};
  display: grid;
  gap: ${makeSpace(16)};
  max-height: calc(100dvh - ${makeLayout("header-height")} - ${makeSpace(48)});
  overflow-y: auto;

  ${makeResponsive({ to: "laptop" })} {
    position: static;
    max-height: none;
  }
`;

const diagramCardCSS = css`
  background: ${makeSemanticColor("surface")};
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: 14px;
  padding: ${makeSpace(12)};

  ${makeResponsive({ to: "tablet" })} {
    overflow-x: auto;
    & > svg {
      min-width: 520px;
    }
  }
`;

const captionCSS = css`
  ${makeText("caption")};
  color: ${makeSemanticColor("text-muted")};
  padding: ${makeSpace(8)} ${makeSpace(4)} 0;
  min-height: 2.6em;

  strong {
    color: ${makeSemanticColor("text")};
  }
`;

/** The contents column on the right; only from desktop up. */
const tocAsideCSS = css`
  position: sticky;
  top: calc(${makeLayout("header-height")} + ${makeSpace(24)});
  max-height: calc(100dvh - ${makeLayout("header-height")} - ${makeSpace(48)});
  overflow-y: auto;

  ${makeResponsive({ to: "desktop" })} {
    display: none;
  }
`;

const tocLabelCSS = css`
  ${makeText("caption")};
  margin: 0 0 ${makeSpace(8)};
  padding-inline: ${makeSpace(12)};
  color: ${makeSemanticColor("text-muted")};
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

/** Under the diagram, between laptop and desktop. */
const tocBelowCSS = css`
  display: none;

  ${makeResponsive({ to: "desktop" })} {
    display: block;
  }
`;

const sectionsCSS = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${makeSpace(80)};
  padding-bottom: 40vh;
`;

/**
 * One manifesto: its intro, then a diagram that stays in view while the
 * sections scroll past it. Whatever section is being read lights up its
 * part of the diagram, and clicking the diagram jumps to that part's section.
 */
export function Manifesto() {
  const manifesto = getManifesto();
  const ids = useMemo(() => manifesto.sections.map((s) => s.id), [manifesto]);
  const activeId = useActiveSection(ids);
  const active = manifesto.sections.find((s) => s.id === activeId);
  const activeIds = useMemo(() => new Set(active?.partIds ?? []), [active]);
  const renderLink = useLinkRenderer();

  useEffect(scrollToHash, []);

  return (
    <article>
      <ManifestoHero subtitle={manifesto.title}>
        <Markdown renderLink={renderLink}>{manifesto.intro}</Markdown>
      </ManifestoHero>

      <div className={gridCSS}>
        <aside className={asideCSS}>
          <div className={diagramCardCSS}>
            <LayerDiagram
              diagram={manifesto.diagram}
              activeIds={activeIds}
              onSelect={scrollToSection}
              label="The front-end layers, and the parts that reach the network. Select one to read its section."
            />
            <p className={captionCSS} aria-live="polite">
              {active ? (
                <>
                  Reading{" "}
                  <strong>
                    <Markdown inline>{active.title}</Markdown>
                  </strong>
                </>
              ) : (
                "Scroll to follow along, or select a layer to jump to it."
              )}
            </p>
          </div>
          <div className={tocBelowCSS}>
            <ManifestoToc sections={manifesto.sections} activeId={activeId} />
          </div>
        </aside>

        <div className={sectionsCSS}>
          {manifesto.sections.map((section) => (
            <ManifestoSection
              key={section.id}
              section={section}
              diagram={manifesto.diagram}
              renderLink={renderLink}
            />
          ))}
        </div>

        <aside className={tocAsideCSS}>
          <p className={tocLabelCSS}>On this page</p>
          <ManifestoToc sections={manifesto.sections} activeId={activeId} />
        </aside>
      </div>
    </article>
  );
}
