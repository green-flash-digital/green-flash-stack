/**
 * A section's page: its own editor and preview where it has them, otherwise
 * a placeholder editor and the token overview.
 */
import type { ReactNode } from "react";
import { data } from "react-router";

import { ColorEditor } from "~/studio/color/ColorEditor";
import { ColorPreview } from "~/studio/color/ColorPreview";
import { sectionById } from "~/studio/sections";
import { SemanticEditor } from "~/studio/semantic/SemanticEditor";
import { SemanticPreview } from "~/studio/semantic/SemanticPreview";
import { SpaceSizeEditor } from "~/studio/space/SpaceEditor";
import { SpacePreview } from "~/studio/space/SpacePreview";
import { StudioSection } from "~/studio/StudioSection";
import { TokenOverview } from "~/studio/TokenOverview";
import { TypographyEditor } from "~/studio/typography/TypographyEditor";
import { TypographyPreview } from "~/studio/typography/TypographyPreview";

import type { Route } from "./+types/section";

const VIEWS: Record<string, { editor: ReactNode; preview: ReactNode }> = {
  color: { editor: <ColorEditor />, preview: <ColorPreview /> },
  semantic: { editor: <SemanticEditor />, preview: <SemanticPreview /> },
  space: { editor: <SpaceSizeEditor />, preview: <SpacePreview /> },
  typography: { editor: <TypographyEditor />, preview: <TypographyPreview /> }
};

export function loader({ params }: Route.LoaderArgs) {
  if (!sectionById(params.section)) throw data("No such section", { status: 404 });
  return null;
}

export default function SectionRoute({ params }: Route.ComponentProps) {
  const section = sectionById(params.section)!;
  const view = VIEWS[section.id] ?? {
    editor: <p>The {section.title.toLowerCase()} editor comes next.</p>,
    preview: <TokenOverview />
  };
  return <StudioSection section={section} editor={view.editor} preview={view.preview} />;
}
