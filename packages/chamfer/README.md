# chamfer

The CLI for [`@chamfer-css/core`](../chamfer-core/README.md).

```sh
npm install -D chamfer
```

## Commands

```sh
chamfer init             # create .chamfer/tokens.json, then build
chamfer build            # tokens.json + .chamfer/utils/ → .chamfer/_generated/
chamfer dev              # build, then rebuild on every change
chamfer add util <name>  # add .chamfer/utils/<name>.ts and custom.<name> in tokens.json, then build
chamfer studio           # edit tokens.json in the local studio
```

`chamfer build` and `chamfer dev` exit non-zero and write nothing when something is wrong, so they're safe in CI. See the [`@chamfer-css/core` README](../chamfer-core/README.md) for how `tokens.json` and `defineUtil` work.

## License

MIT
