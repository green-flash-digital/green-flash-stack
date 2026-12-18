import { defineConfig } from "@boundary-driven/core";

export default defineConfig({
  wireTypes: false,
  packages: [
    {
      match: /^@linaria\//,
      only: ["routes", "features", "ui"],
      why: "domain/, platform/ and shared/ have no styles"
    },
    {
      match: /^(react-markdown|remark-|rehype-|highlight\.js)/,
      only: ["ui"],
      why: "the markdown renderer is a vendor, wrapped once in ui/markdown"
    }
  ],
  // `#` imports that aren't units. The manifesto is this site's "backend",
  // read only by the domain's normalizer. The design tokens are styles.
  aliases: [
    { prefix: "#content/", only: ["domain"], why: "only the domain reads the raw manifestos" },
    { prefix: "#tokens", only: ["routes", "features", "ui"], why: "design tokens are for styles" }
  ]
});
