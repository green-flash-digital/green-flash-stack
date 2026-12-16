import type { TurboCacheEnv } from "../env.ts";
import app from "../index.ts";

type Stored = { data: Uint8Array; customMetadata: Record<string, string> };

/** Just enough of R2Bucket for the routes, in memory. */
export function fakeBucket() {
  const store = new Map<string, Stored>();
  const toObject = (key: string, s: Stored) => ({
    key,
    size: s.data.byteLength,
    customMetadata: s.customMetadata
  });
  return {
    store,
    async head(key: string) {
      const s = store.get(key);
      return s ? toObject(key, s) : null;
    },
    async get(key: string) {
      const s = store.get(key);
      return s ? { ...toObject(key, s), body: new Blob([s.data]).stream() } : null;
    },
    async put(
      key: string,
      value: ReadableStream,
      opts: { customMetadata?: Record<string, string> }
    ) {
      const data = new Uint8Array(await new Response(value).arrayBuffer());
      store.set(key, { data, customMetadata: opts.customMetadata ?? {} });
    }
  };
}

export const TOKEN = "test-token";

/** A fresh bucket + env, and request helpers bound to them. */
export function setup() {
  const bucket = fakeBucket();
  const env: TurboCacheEnv = { TURBO_CACHE: bucket as unknown as R2Bucket, TURBO_TOKEN: TOKEN };

  function call(path: string, init: RequestInit = {}, token: string | null = TOKEN) {
    const headers = new Headers(init.headers);
    if (token !== null) headers.set("Authorization", `Bearer ${token}`);
    return app.request(path, { ...init, headers }, env);
  }

  function upload(path: string, body: string, headers: Record<string, string> = {}) {
    return call(path, {
      method: "PUT",
      body,
      headers: { "Content-Length": String(body.length), ...headers }
    });
  }

  return { bucket, env, call, upload };
}
