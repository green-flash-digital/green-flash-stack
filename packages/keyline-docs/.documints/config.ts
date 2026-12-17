import { defineDocumintsConfig } from "documints";

import { defineDocumintsOrdering } from "./.generated/order.js";

export default defineDocumintsConfig({
  docs: "../docs/**/*.doc.{md,mdx,tsx}",
  siteUrl: "https://keyline.greenflash.digital",
  // The home page uses its own card (image in its frontmatter, drawn by
  // `yarn og`); every other page gets one drawn at build.
  socialCards: {
    background: "radial-gradient(circle at 88% 45%, #2a2545 0%, #141a19 60%)",
    foreground: "#f2f5f4",
    accent: "#2dd4bf",
    logo: "/keyline-wordmark-dark.svg"
  },
  editUrl:
    "https://github.com/green-flash-digital/green-flash-stack/edit/main/packages/keyline-docs",
  header: {
    title: "keyline",
    logo: { src: "/keyline-wordmark.svg", alt: "keyline" },
    links: [
      [
        { type: "section", title: "Guides" },
        { type: "section", title: "Reference" }
      ],
      [
        {
          type: "social",
          provider: "github",
          href: "https://github.com/green-flash-digital/green-flash-stack",
          label: "GitHub"
        }
      ]
    ]
  },
  order: defineDocumintsOrdering({
    guides: [
      { introduction: ["why-keyline", "getting-started", "project-structure"] },
      {
        utils: [
          "overview",
          "make-color",
          "make-semantic-color",
          "make-light-dark",
          "make-space",
          "make-size",
          "make-rem",
          "make-px",
          "make-font-family",
          "make-font-weight",
          "make-text",
          "make-responsive",
          "make-container",
          "make-container-query",
          "make-radius",
          "make-layer",
          "make-duration",
          "make-easing",
          "make-transition",
          "make-focus-ring",
          "make-reset",
          "make-visually-hidden"
        ]
      },
      { theming: ["themes", "dark-mode"] },
      { "custom-utils": ["writing-a-util", "advanced-utils"] },
      { "styling-libraries": ["compatibility"] },
      { sharing: ["publishing-a-tokens-package", "multiple-design-systems"] },
      { studio: ["studio", "editing-and-saving", "checks"] }
    ],
    reference: ["cli", "tokens-file", "built-in-utils", "the-build", "package-exports"]
  })
});
