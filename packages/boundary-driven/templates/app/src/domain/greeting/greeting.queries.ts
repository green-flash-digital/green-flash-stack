import type { QueryDescriptor } from "#platform/data";

import type { Greeting } from "./greeting.model.ts";
import { toGreeting } from "./greeting.normalize.ts";
import type { GreetingWire } from "./greeting.normalize.ts";

/**
 * What to load and how to read it. Replace the stand-in below with a real
 * request, e.g. `fetch("/api/greeting").then((res) => res.json())`.
 */
export function getGreeting(): QueryDescriptor<Greeting> {
  return {
    key: ["greeting"],
    load: async () => {
      const wire: GreetingWire = {
        greeting_text: "Hello from the domain",
        author_name: "greeting.queries.ts",
        sent_at: new Date().toISOString()
      };
      return toGreeting(wire);
    }
  };
}
