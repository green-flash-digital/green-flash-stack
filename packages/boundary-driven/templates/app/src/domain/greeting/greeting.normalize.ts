import { formatDate } from "#shared/format";

import type { Greeting } from "./greeting.model.ts";

/** The backend's shape, as it arrives. Only this file reads it. */
export type GreetingWire = {
  greeting_text: string;
  author_name: string;
  sent_at: string;
};

export function toGreeting(wire: GreetingWire): Greeting {
  return {
    message: wire.greeting_text,
    author: wire.author_name,
    sentAt: formatDate(wire.sent_at)
  };
}
