import { describe, expect, it } from "vitest";

import { setup } from "../test-utils/index.ts";

describe("auth", () => {
  it("rejects a missing token", async () => {
    const { call } = setup();
    expect((await call("/v8/artifacts/status", {}, null)).status).toBe(401);
  });

  it("rejects a wrong token", async () => {
    const { call } = setup();
    expect((await call("/v8/artifacts/status", {}, "nope")).status).toBe(401);
  });

  it("rejects everything when TURBO_TOKEN is unset", async () => {
    const { call, env } = setup();
    env.TURBO_TOKEN = "";
    expect((await call("/v8/artifacts/status", {}, "")).status).toBe(401);
  });

  it("applies to unknown paths too", async () => {
    const { call } = setup();
    expect((await call("/", {}, null)).status).toBe(401);
  });
});
