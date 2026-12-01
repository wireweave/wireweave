# Parse and validate a design

## Sub-features

- Parse a valid `.wf` file to a page AST.
- Reject malformed DSL with nonzero exit status and a parse diagnostic.
- Strictly validate a supported design.

## How to get to it (user POV)

Run `wireweave parse design.wf` or `wireweave validate design.wf --strict` in a terminal. In this checkout, use `node packages/cli/dist/index.js` in place of the installed `wireweave` executable.

Run `wireweave parse design.wf --language-version 4.0.0` for the canonical V4
document, or pass `-` to read UTF-8 from stdin. Authored V4 errors return status 2
and a JSON diagnostic array on stderr. Use `--diagnostics <path>` to write
that array to a new file and `--format summary` for a human-readable view.
The V4 reader applies Core's 64 MiB whole-source ceiling.
Use `--include-locations --locations-output <path>` with V4 JSON to write the
[location sidecar](../../../../docs/spec/CLI-PARSE-LOCATIONS.md).

## Driving it with verify-local-tools

Run `node scripts/verify-local-tools.mjs doctor`, then `node scripts/verify-local-tools.mjs drive parse`. The helper writes `page "Harness proof" { text "Saved proof" button "Continue" }` to a fresh `.wf` file. The real CLI must return one page with that title and text, reject `page { ??? }` with status 1, and report one page for strict validation. Inspect `parsed.json` and `commands.json` in the printed proof directory.

The same check compares the built CLI's V4 AST and malformed-source diagnostics
with the public Core parser. It checks file and stdin equivalence with a BOM,
CRLF and Unicode, rejects malformed UTF-8 and oversized input, and verifies
the diagnostic file and summary options. Inspect `parsed-v4.json` and
`commands.json` for those results.

The V4 location check compares the sidecar from file and stdin with the
unmodified AST, verifies its digests and Core spans, and checks identical
retry and conflicting destination behavior. Retain `parse-locations.json`.

## Gotchas

Missing built dependencies or stale dist fails doctor. The rejected input is an expected failure inside a successful journey, not an ignored product failure. This fixture does not prove diagnostics for every grammar production or unknown attribute; run the affected parser and validation regression suites for those changes.
