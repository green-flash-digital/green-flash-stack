# keylinejs

The `keyline` CLI for [`@keylinejs/core`](../keyline-core/README.md).

```sh
npm install -D keylinejs
```

Or start a project without installing first: `npx keylinejs init`.

## Commands

```sh
keyline init             # create .keyline/tokens.json, then build
keyline build            # tokens.json + .keyline/utils/ → .keyline/_generated/
keyline build --dist dist  # also compile to dist/ as JavaScript + types, to publish
keyline dev              # build, then rebuild on every change (takes --dist too)
keyline add util <name>  # add .keyline/utils/<name>.ts and custom.<name> in tokens.json, then build
keyline studio           # edit tokens.json in the local studio
```

`keyline build` and `keyline dev` exit non-zero and write nothing when something is wrong, so they're safe in CI. See the [`@keylinejs/core` README](../keyline-core/README.md) for how `tokens.json` and `defineUtil` work.

## License

MIT
