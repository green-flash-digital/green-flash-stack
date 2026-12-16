/**
 * Where a section shows what it configures, built from the live CSS. The
 * CSS's `:root` is scoped to this element, so your tokens can't touch
 * Studio's own (even with the same prefix), and the selected theme and
 * mode apply with the same `data-theme` and `color-scheme` your app uses.
 */
import type { ReactNode } from "react";

import { makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { previewItemStyles } from "./editor/PreviewItem";
import { useStudio } from "./studio.context";

const styles = css`
  min-height: 100%;
  padding: ${makeSpace(32)};
  background: Canvas;
  color: CanvasText;
  transition:
    background 0.15s ease-in-out,
    color 0.15s ease-in-out;
`;

const scope = (rootCss: string) => rootCss.replaceAll(":root", "[data-studio-preview]");

export function StudioPreview({ children }: { children: ReactNode }) {
  const { css: rootCss, theme, mode } = useStudio();
  return (
    <div
      className={classes(styles, previewItemStyles)}
      data-studio-preview=""
      data-theme={theme}
      style={{ colorScheme: mode }}
    >
      <style>{scope(rootCss)}</style>
      {children}
    </div>
  );
}
