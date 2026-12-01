# @wireweave/cli

The terminal entry point for Wireweave language tools.

The [public tool contract](../../docs/spec/TOOLING.md#4-cli) defines this package's APIs, behavior, configuration and compatibility. The [language contract](../../docs/spec/LANGUAGE.md) defines the DSL. [Package metadata](package.json) owns package versions, exports, dependencies and scripts.

## Installation

Use Node.js >=22.22.2. Replace `<pinned-version>` with the release selected for your toolchain.

```bash
npm install --global '@wireweave/cli@<pinned-version>'
```

The installed executable is `wireweave`. Setup, transports and credentials are defined by the tool contract.

## Validate, compile and export a V4 AppBundle

Pass the canonical AppBundle JSON and one `--module-source <id=path>` per
declared module. Relative paths are resolved from the working directory. The
CLI reads the explicitly selected UTF-8 files and Core checks the declaration
bytes against the pinned digests and canonical modules. AppBundle JSON supplies
no file paths.

```sh
wireweave validate app.json --language-version 4.0.0 --mode app --module-source main=main.wf --module-source shared=shared.wf
wireweave compile app.json --module-source main=main.wf --module-source shared=shared.wf -o app.html
wireweave export-svg app.json --module-source main=main.wf --module-source shared=shared.wf -o app.svg
```

App validation runs the Core linker and reports its diagnostics on rejection.
V4 fragment validation checks static semantics for a source file. A standalone
fragment may contain anonymous pages or definitions with no app entry. Supply
required import sources using `--module-source <id=path>`, with paths relative
to the working directory. Both V4 modes apply the same checks with or without
`--strict`. Legacy source validation retains its existing behavior.

```sh
wireweave validate review.wf --language-version 4.0.0 --mode fragment
wireweave validate review.wf --language-version 4.0.0 --mode fragment --module-source shared=shared.wf
```

Omit `-o` to write the artifact to stdout. SVG uses the bundle entry by default,
supports `--all-screens`, and embeds its static manifest. To export a single
V4 application source file, use `wireweave export-svg app.wf`.

## Development

Run from the monorepo root after the [workspace setup](../../README.md).

```bash
pnpm --filter @wireweave/cli run build
pnpm --filter @wireweave/cli run typecheck
pnpm --filter @wireweave/cli run lint
pnpm --filter @wireweave/cli run test
pnpm --filter @wireweave/cli run format:check
```

License: MIT.
