import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import wyw from "@wyw-in-js/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    // Linaria (via wyw-in-js) extracts css`` to static CSS at build time.
    wyw({
      include: ["**/*.{ts,tsx}"],
      babelOptions: {
        presets: ["@babel/preset-typescript", "@babel/preset-react"]
      }
    } as Parameters<typeof wyw>[0])
  ],
  resolve: {
    alias: {
      // The manifestos live next to the apps they describe, outside this
      // package. Only domain/ may import them (see boundary-driven.config.ts).
      "#content": fileURLToPath(new URL("./content", import.meta.url))
    }
  },
  server: { port: 5174 }
});
