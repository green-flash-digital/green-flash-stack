import { beforeEach, describe, expect, it } from "vitest";

import { setup } from "../../test-utils/index.ts";

const HASH = "abc123def456";
let t: ReturnType<typeof setup>;

beforeEach(() => {
  t = setup();
});

describe("status", () => {
  it("reports enabled, with or without the v8 prefix", async () => {
    for (const path of ["/v8/artifacts/status", "/artifacts/status"]) {
      const res = await t.call(path);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ status: "enabled" });
    }
  });
});

describe("artifacts", () => {
  it("round-trips an artifact with its metadata", async () => {
    const put = await t.upload(`/v8/artifacts/${HASH}?slug=my-team`, "tarball-bytes", {
      "x-artifact-duration": "1234",
      "x-artifact-tag": "c2lnbmF0dXJl"
    });
    expect(put.status).toBe(202);
    expect(await put.json()).toEqual({ urls: [`/v8/artifacts/${HASH}`] });
    expect(t.bucket.store.has(`my-team/${HASH}`)).toBe(true);

    const head = await t.call(`/v8/artifacts/${HASH}?slug=my-team`, { method: "HEAD" });
    expect(head.status).toBe(200);
    expect(head.headers.get("x-artifact-duration")).toBe("1234");

    const get = await t.call(`/v8/artifacts/${HASH}?slug=my-team`);
    expect(get.status).toBe(200);
    expect(await get.text()).toBe("tarball-bytes");
    expect(get.headers.get("Content-Length")).toBe("13");
    expect(get.headers.get("x-artifact-tag")).toBe("c2lnbmF0dXJl");
    expect(get.headers.get("x-artifact-duration")).toBe("1234");
  });

  it("keeps teams apart", async () => {
    await t.upload(`/v8/artifacts/${HASH}?teamId=team_a`, "a");
    expect((await t.call(`/v8/artifacts/${HASH}?teamId=team_b`)).status).toBe(404);
  });

  it("404s a missing artifact on GET and HEAD", async () => {
    expect((await t.call(`/v8/artifacts/${HASH}`)).status).toBe(404);
    expect((await t.call(`/v8/artifacts/${HASH}`, { method: "HEAD" })).status).toBe(404);
  });

  it("rejects a non-hex hash", async () => {
    expect((await t.call("/v8/artifacts/..%2Fsecret")).status).toBe(400);
  });

  it("rejects an oversized tag", async () => {
    const res = await t.upload(`/v8/artifacts/${HASH}`, "x", { "x-artifact-tag": "a".repeat(601) });
    expect(res.status).toBe(400);
  });
});

describe("query", () => {
  it("reports found, missing and invalid hashes", async () => {
    await t.upload(`/v8/artifacts/${HASH}`, "12345", { "x-artifact-duration": "50" });
    const res = await t.call("/v8/artifacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hashes: [HASH, "ffff", "not-hex"] })
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      [HASH]: { size: 5, taskDurationMs: 50 },
      ffff: null,
      "not-hex": { error: { message: "Invalid hash" } }
    });
  });

  it("rejects a malformed body", async () => {
    expect((await t.call("/v8/artifacts", { method: "POST", body: "{}" })).status).toBe(400);
  });
});

describe("events", () => {
  it("acknowledges events", async () => {
    expect((await t.call("/v8/artifacts/events", { method: "POST", body: "[]" })).status).toBe(200);
  });
});
