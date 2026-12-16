import { expect, it } from "vitest";

import { setup } from "./test-utils/index.ts";

it("404s unknown paths", async () => {
  const { call } = setup();
  expect((await call("/")).status).toBe(404);
});
