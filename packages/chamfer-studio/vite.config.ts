import { reactRouter } from "@react-router/dev/vite";
import wyw from "@wyw-in-js/vite";
import { defineConfig } from "vite";
import devtoolsJson from "vite-plugin-devtools-json";

export default defineConfig({
  clearScreen: false,
  server: {
    warmup: {
      // Pre-bundle before the first request so middleware mode doesn't 504
      clientFiles: ["./app/root.tsx"]
    }
  },
  optimizeDeps: {
    // Scan all of app/ up front. Scanning only root.tsx left deps imported from
    // routes (chroma-js, zod, immer…) to be found on first request; the
    // re-optimize that triggers splits react-router into a new chunk, the page
    // loads two copies, and hydration fails ("render inside a <HydratedRouter>").
    entries: ["./app/**/*.tsx"],
    // Explicit include list prevents mid-request discovery that causes 504s in middleware mode
    include: [
      "react",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "react-dom",
      "react-dom/client",
      "react-router",
      "react-router/dom"
    ],
    exclude: ["globby"]
  },
  ssr: {
    // Core finds its tokens.schema.json next to its own files; bundling it
    // into the server build would lose them.
    external: ["@chamfer-css/core"]
  },
  resolve: {
    tsconfigPaths: true
  },
  plugins: [
    wyw({
      // Scope to app source files only — the previous "/**/*" pattern matched all
      // TypeScript files on the filesystem including node_modules
      include: ["app/**/*.{ts,tsx}"],
      exclude: ["node_modules"]
    }),
    devtoolsJson(),
    reactRouter()
  ]
});
