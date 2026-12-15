/**
 * Every section, until it gets its own editor and preview (Phase 5, step 3):
 * the token overview as the preview.
 */
import { data } from "react-router";

import { sectionById } from "~/studio/sections";
import { StudioSection } from "~/studio/StudioSection";
import { TokenOverview } from "~/studio/TokenOverview";

import type { Route } from "./+types/section";

export function loader({ params }: Route.LoaderArgs) {
  if (!sectionById(params.section)) throw data("No such section", { status: 404 });
  return null;
}

export default function SectionRoute({ params }: Route.ComponentProps) {
  const section = sectionById(params.section)!;
  return (
    <StudioSection
      section={section}
      editor={<p>The {section.title.toLowerCase()} editor comes next.</p>}
      preview={<TokenOverview />}
    />
  );
}
