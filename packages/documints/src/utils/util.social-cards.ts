import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

import { renderAsync } from "@resvg/resvg-js";
import satori from "satori";

/**
 * Social cards: the 1200x630 image a link preview shows (Slack, X, LinkedIn,
 * iMessage, etc...). `documints build` draws one per page from its title, so
 * a shared link shows which page it is. Drawn with satori (layout to SVG) and
 * resvg (SVG to PNG), so it needs no browser.
 */

export const SOCIAL_CARD_WIDTH = 1200;
export const SOCIAL_CARD_HEIGHT = 630;

export type SocialCardTheme = {
  /** A color or a CSS gradient. */
  background: string;
  foreground: string;
  /** The section path above the title, and the bar along the bottom. */
  accent: string;
  /** A file in `.documints/public`, e.g. "/logo.svg". SVG or PNG. */
  logo?: string;
};

export type SocialCard = {
  /** The page's own title, e.g. "Why keyline". */
  title: string;
  /** Where it sits, e.g. ["Guides", "Introduction"]. */
  section: string[];
  /** Shown at the bottom, e.g. "keyline.greenflash.digital". */
  site?: string;
};

/** Where a route's card is written and served, e.g. "/og/guides/introduction/why-keyline.png". */
export function getSocialCardHref(routePath: string): string {
  return `/og${routePath === "/" ? "/index" : routePath}.png`;
}

/** The `og:` and `twitter:` tags that point a page at its card. `image` is absolute. */
export function renderSocialCardMeta(args: { url: string; image: string; alt: string }): string {
  const attr = (text: string) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return [
    `<meta property="og:url" content="${attr(args.url)}" />`,
    `<meta property="og:image" content="${attr(args.image)}" />`,
    `<meta property="og:image:width" content="${SOCIAL_CARD_WIDTH}" />`,
    `<meta property="og:image:height" content="${SOCIAL_CARD_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${attr(args.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:image" content="${attr(args.image)}" />`
  ].join("\n");
}

type Node = { type: string; props: Record<string, unknown> };

/** satori takes React-shaped elements; this file is plain TS, so build them by hand. */
function h(type: string, style: Record<string, unknown>, ...children: (Node | string)[]): Node {
  return { type, props: { style, children: children.length === 1 ? children[0] : children } };
}

/** Width over height, from an SVG's viewBox or a PNG's header. */
function aspectRatio(file: Buffer, ext: string): number {
  if (ext === ".png") return file.readUInt32BE(16) / file.readUInt32BE(20);
  const viewBox = /viewBox="([^"]+)"/.exec(file.toString("utf8"))?.[1];
  const [, , width, height] = (viewBox ?? "0 0 1 1").split(/[\s,]+/).map(Number);
  return width && height ? width / height : 1;
}

/**
 * Loads the fonts and logo once, then draws a card per call. `publicDir` is
 * where `theme.logo` is looked up.
 */
export async function createSocialCardRenderer(theme: SocialCardTheme, publicDir: string) {
  const require = createRequire(import.meta.url);
  const font = (weight: 500 | 700) =>
    readFile(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));
  const fonts = [
    { name: "Inter", data: await font(500), weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: await font(700), weight: 700 as const, style: "normal" as const }
  ];

  let logo: Node | undefined;
  if (theme.logo) {
    const file = await readFile(path.join(publicDir, theme.logo));
    const ext = path.extname(theme.logo).toLowerCase();
    const mime = ext === ".svg" ? "image/svg+xml" : "image/png";
    const height = 56;
    logo = {
      type: "img",
      props: {
        src: `data:${mime};base64,${file.toString("base64")}`,
        width: Math.round(height * aspectRatio(file, ext)),
        height
      }
    };
  }

  const background = theme.background.includes("gradient(")
    ? { backgroundImage: theme.background }
    : { backgroundColor: theme.background };

  return async function render(card: SocialCard): Promise<Buffer> {
    const titleSize = card.title.length > 40 ? 64 : card.title.length > 24 ? 80 : 96;
    // The card is a fixed frame with absolutely-placed parts: satori's
    // percentage heights don't include padding, so a padded flex column
    // overflows the bottom edge.
    const tree = h(
      "div",
      {
        width: SOCIAL_CARD_WIDTH,
        height: SOCIAL_CARD_HEIGHT,
        display: "flex",
        position: "relative",
        fontFamily: "Inter",
        color: theme.foreground,
        ...background
      },
      h(
        "div",
        {
          position: "absolute",
          top: 72,
          left: 80,
          right: 80,
          bottom: 72,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between"
        },
        h("div", { display: "flex", height: 56 }, ...(logo ? [logo] : [])),
        h(
          "div",
          { display: "flex", flexDirection: "column", gap: 20 },
          ...(card.section.length
            ? [
                h(
                  "div",
                  { fontSize: 32, fontWeight: 500, color: theme.accent },
                  card.section.join("  /  ")
                )
              ]
            : []),
          h(
            "div",
            {
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              lineClamp: 2
            },
            card.title
          )
        ),
        h("div", { fontSize: 26, fontWeight: 500, opacity: 0.55 }, card.site ?? "")
      ),
      h("div", {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 12,
        backgroundColor: theme.accent
      })
    );

    // satori's types want a ReactNode; this is the same shape without React.
    const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
      width: SOCIAL_CARD_WIDTH,
      height: SOCIAL_CARD_HEIGHT,
      fonts
    });
    // Off the main thread, so several cards can be drawn at once.
    const png = await renderAsync(svg, { fitTo: { mode: "width", value: SOCIAL_CARD_WIDTH } });
    return png.asPng();
  };
}
