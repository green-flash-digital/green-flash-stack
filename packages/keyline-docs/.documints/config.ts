import { defineDocumintsConfig } from "documints";

export default defineDocumintsConfig({
  docs: "../docs/**/*.doc.{md,mdx,tsx}",
  siteUrl: "https://keyline.greenflash.digital",
  editUrl:
    "https://github.com/green-flash-digital/green-flash-stack/edit/main/packages/keyline-docs",
  header: {
    title: "keyline",
    links: [
      [
        {
          type: "social",
          provider: "github",
          href: "https://github.com/green-flash-digital/green-flash-stack",
          label: "GitHub"
        }
      ]
    ]
  }
});
