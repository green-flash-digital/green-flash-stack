import react from "@vitejs/plugin-react";
import wyw from "@wyw-in-js/vite";
import { defineConfig } from "vite";

const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4100";

export default defineConfig({
  plugins: [
    react(),
    // Linaria (via wyw-in-js) extracts css`` to static CSS at build time.
    // `babelOptions` works at runtime but isn't in the plugin's types,
    // the same as in documints.
    wyw({
      include: ["**/*.{ts,tsx}"],
      babelOptions: {
        presets: ["@babel/preset-typescript", "@babel/preset-react"]
      }
    } as Parameters<typeof wyw>[0])
  ],
  server: {
    port: 5173,
    // The app calls /api on its own origin, so cookies and CORS behave the
    // way they would behind a real gateway.
    proxy: {
      "/api": {
        target: API_ORIGIN,
        rewrite: (path) => path.replace(/^\/api/, "")
      }
    }
  }
});
