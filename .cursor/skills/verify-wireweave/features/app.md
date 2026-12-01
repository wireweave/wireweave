# Compile and execute a Core 4 app

## Sub-features

- Parse canonical language 4.0.0 and admit an explicit AppBundle.
- Round-trip an explicit V4 module through the public `printV4Module` export.
- Link and compile deterministic standalone HTML with a matching digest.
- Extract route operations and reduce those authored events through the public runtime API.

## How to get to it (user POV)

Library consumers use `parse` from `@wireweave/core`, then `createAppBundle`, `linkApp`, `compileApp`, `createRuntime` and `reduceEvent` from `@wireweave/core/app`. The source fixture is `minimal-navigation` in `docs/spec/examples.json`.

## Driving it with verify-local-tools

Run `node scripts/verify-local-tools.mjs drive app` after building this develop checkout. The helper resolves the public package exports from the SDK consumer, parses the canonical fixture with language version 4.0.0, admits its explicit module bytes, links and compiles it twice. It verifies identical HTML and the artifact's SHA-256 digest. The public runtime starts at Home, accepts clicks on the authored `settingsLink` and `homeLink` identities, and produces Settings then Home without mutating the prior snapshot. Retain `app.wf`, `app.html`, and `app.json` with the manifest, actions and observed routes.

The same journey runs the built CLI's `validate --mode app`, `compile` and
`export-svg` commands with
the `imported-shell-component` AppBundle and explicitly selected module files.
It also drives V4 fragment validation with an anonymous page, a missing and
then supplied import, and a reference to an undefined component with and without
`--strict`.
It checks that app validation and compilation return the same linker
diagnostics for a missing import. It checks unchanged output for missing or changed sources,
then restores the sources and verifies byte-identical output. It also compares
bundle SVG with the existing single-source command. Retain `bundle.html`,
`bundle.svg`, and `commands.json` for this part of the journey.

## Gotchas

This journey verifies deterministic AppBundle behavior through the public library and the built CLI. Use real browser controls to verify DOM event binding, rendered geometry, or browser accessibility. Target `develop` for Core v2 PRs. The repository's release policy governs npm beta publication. Verify published artifacts through an installed registry package.

## Installed source-resource catalog

The public `/spec` exports `languageSourceResources` and
`resolveLanguageSourceResource(uri)`. After a fresh Core build and pack, import
both ESM and CJS from the installed tarball, encode each resource's text as UTF-8,
and compare byte length and SHA-256 with its manifest and canonical source.
Unknown URLs, paths and URI fragments must return null without network access.
The resources are frozen. These source assets do not establish the still-missing
external product schema closure, complete language profile or browser capability.
