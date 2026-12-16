/**
 * A section's page (/config/:section, or /config/:section/:tab for sections
 * with tabs): its own editor and preview where it has them, otherwise a
 * placeholder editor and the token overview.
 */
import type { ReactNode } from "react";
import { data, redirect } from "react-router";

import { BreakpointsEditor } from "~/studio/breakpoints/BreakpointsEditor";
import { BreakpointsPreview } from "~/studio/breakpoints/BreakpointsPreview";
import { ColorEditor } from "~/studio/color/ColorEditor";
import { ColorPreview } from "~/studio/color/ColorPreview";
import { ContainersEditor } from "~/studio/containers/ContainersEditor";
import { ContainersPreview } from "~/studio/containers/ContainersPreview";
import { FocusEditor } from "~/studio/focus/FocusEditor";
import { FocusPreview } from "~/studio/focus/FocusPreview";
import { FoundationsEditor } from "~/studio/foundations/FoundationsEditor";
import { FoundationsPreview } from "~/studio/foundations/FoundationsPreview";
import { LayersEditor } from "~/studio/layers/LayersEditor";
import { LayersPreview } from "~/studio/layers/LayersPreview";
import { MotionEditor } from "~/studio/motion/MotionEditor";
import { MotionPreview } from "~/studio/motion/MotionPreview";
import { RadiusEditor } from "~/studio/radius/RadiusEditor";
import { RadiusPreview } from "~/studio/radius/RadiusPreview";
import { MOVED_SECTIONS, resolveSection } from "~/studio/sections";
import { SemanticEditor } from "~/studio/semantic/SemanticEditor";
import { SemanticPreview } from "~/studio/semantic/SemanticPreview";
import { SizesEditor, SpaceStepsEditor } from "~/studio/space/SpaceEditor";
import { SizesPreview, SpacePreview } from "~/studio/space/SpacePreview";
import { StudioOverview } from "~/studio/StudioOverview";
import { StudioSection } from "~/studio/StudioSection";
import { TokenOverview } from "~/studio/TokenOverview";
import { TypographyEditor } from "~/studio/typography/TypographyEditor";
import { TypographyPreview } from "~/studio/typography/TypographyPreview";

import type { Route } from "./+types/section";

/** Keyed by section id, or "section/tab" for sections with tabs. */
const VIEWS: Record<string, { editor: ReactNode; preview: ReactNode }> = {
  foundations: { editor: <FoundationsEditor />, preview: <FoundationsPreview /> },
  "color/palette": { editor: <ColorEditor />, preview: <ColorPreview /> },
  "color/roles": { editor: <SemanticEditor />, preview: <SemanticPreview /> },
  type: { editor: <TypographyEditor />, preview: <TypographyPreview /> },
  space: { editor: <SpaceStepsEditor />, preview: <SpacePreview /> },
  sizes: { editor: <SizesEditor />, preview: <SizesPreview /> },
  breakpoints: { editor: <BreakpointsEditor />, preview: <BreakpointsPreview /> },
  containers: { editor: <ContainersEditor />, preview: <ContainersPreview /> },
  radius: { editor: <RadiusEditor />, preview: <RadiusPreview /> },
  layers: { editor: <LayersEditor />, preview: <LayersPreview /> },
  motion: { editor: <MotionEditor />, preview: <MotionPreview /> },
  focus: { editor: <FocusEditor />, preview: <FocusPreview /> }
};

export { skipQueryOnlyRevalidation as shouldRevalidate } from "~/studio/editor/ItemList";

export function loader({ params }: Route.LoaderArgs) {
  const moved = MOVED_SECTIONS[params.section];
  if (moved && !params.tab) throw redirect(moved);
  const resolved = resolveSection(params.section, params.tab);
  if (!resolved) throw data("No such section", { status: 404 });
  // /config/color → /config/color/palette, so each tab has one URL.
  if (resolved.tab && !params.tab) {
    throw redirect(`/config/${resolved.section.id}/${resolved.tab.id}`);
  }
  return null;
}

export default function SectionRoute({ params }: Route.ComponentProps) {
  const { section, tab } = resolveSection(params.section, params.tab)!;
  if (section.id === "overview") return <StudioOverview />;
  const view = VIEWS[tab ? `${section.id}/${tab.id}` : section.id] ?? {
    editor: <p>The {section.title.toLowerCase()} editor comes next.</p>,
    preview: <TokenOverview />
  };
  return <StudioSection section={section} editor={view.editor} preview={view.preview} />;
}
