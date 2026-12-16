import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // StudioServer serves this build (studio-server/StudioServer.ts).
  buildDirectory: "build-local"
} satisfies Config;
