import { defineConfig } from "@boundary-driven/core";

export default defineConfig({
  packages: [
    {
      match: /^@boundary-driven\/api(\/|$)/,
      only: [],
      why: "the app talks to the backend over HTTP, never by import"
    },
    {
      match: /^@linaria\//,
      only: ["routes", "features", "ui"],
      why: "domain/, platform/ and shared/ have no styles"
    }
  ]
});
