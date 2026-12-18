import frontendSource from "#content/frontend.md?raw";

import type { Manifesto } from "./manifesto.model.ts";
import { toManifesto } from "./manifesto.normalize.ts";

let cached: Manifesto | undefined;

/** The front-end manifesto, parsed once. The content is bundled, so this never waits. */
export function getManifesto(): Manifesto {
  cached ??= toManifesto(frontendSource);
  return cached;
}
