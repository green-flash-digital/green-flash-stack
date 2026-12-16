# @green-flash/turbo-cache

Self-hosted [Turborepo remote cache](https://turborepo.dev/docs/core-concepts/remote-caching#self-hosting) on a Cloudflare Worker, storing artifacts in R2.

Implements the Remote Cache API: `GET /artifacts/status`, `HEAD|GET|PUT /artifacts/:hash`, `POST /artifacts` (batch query) and `POST /artifacts/events` (acknowledged, not stored), with or without the `/v8` prefix turbo uses. Every request needs `Authorization: Bearer <TURBO_TOKEN>`. Artifacts are keyed `<team>/<hash>` from the `teamId`/`slug` turbo sends, so one deployment can serve several repos.

## Deploy

```sh
cd packages/turbo-cache
npx wrangler r2 bucket create turbo-cache
npx wrangler secret put TURBO_TOKEN      # any long random string, e.g. `openssl rand -hex 32`
yarn deploy                              # also creates the turbo-cache.greenflash.digital DNS record + cert
```

Optional: expire old artifacts so the bucket doesn't grow forever:

```sh
npx wrangler r2 bucket lifecycle add turbo-cache expire-artifacts --expire-days 30
```

## Use it

Set these wherever turbo runs (locally, and as GitHub Actions secrets/vars in CI):

```sh
TURBO_API=https://turbo-cache.greenflash.digital
TURBO_TOKEN=<the same token>
TURBO_TEAM=green-flash
```

## Develop

```sh
cp .dev.vars.example .dev.vars
yarn dev           # wrangler dev, local R2
yarn test
yarn cf-typegen    # after changing wrangler.jsonc
```

Workers cap request bodies at 100 MB (Free/Pro plans), so a single task output larger than that won't upload; turbo logs it and carries on.
