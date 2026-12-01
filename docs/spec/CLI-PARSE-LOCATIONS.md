# CLI V4 parse location sidecar

This repository contract specifies the location sidecar named in [TOOLING §4](TOOLING.md#4-cli). Toolchain support requires a CLI that implements this contract.

## Command and destination

Pass both `--include-locations` and `--locations-output <path>` to explicit V4 JSON parsing. JSON is the default format. The same flags apply to a file or `-` for stdin.

```sh
wireweave parse design.wf --language-version 4.0.0 --include-locations --locations-output design.locations.json
wireweave parse - --language-version 4.0.0 --include-locations --locations-output stdin.locations.json < design.wf
```

Either flag alone is an invocation error with status 1. The sidecar capability is available with `--language-version 4.0.0` and JSON output. A request for the sidecar with legacy parsing or `--format summary` is unsupported and exits 4. The path names a file in a caller-selected output directory, including when the input comes from stdin. There is no inferred path. The CLI treats `-` as an input selector only and rejects it as the sidecar destination with status 1. Validate these option combinations before reading the source.

With the flags enabled, stdout contains the same `ParsedDocument` JSON bytes as the same successful invocation with neither flag. The sidecar writes its own file. Use the existing diagnostic channel or a distinct `--diagnostics <path>` for machine diagnostics. The [canonical document schema](schema.json#/$defs/ParsedDocument) keeps its existing shape.

## Sidecar document

Version `1.0.0` has exactly the required fields below. Digests use the `sha256:` prefix and 64 lowercase hexadecimal digits.

| Field              | Meaning                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `schemaVersion`    | Sidecar format version `1.0.0`, independent of the AST schema version.                                                           |
| `sourceDigest`     | Digest of the exact input bytes, including any BOM and original line endings, read from the file or stdin before UTF-8 decoding. |
| `sourceByteLength` | Length in bytes of the same input, as a nonnegative safe integer.                                                                |
| `astDigest`        | Digest of the exact UTF-8 AST JSON payload emitted on stdout, including its terminating newline.                                 |
| `locations`        | Array of location entries ordered by ascending UTF-16 code units of the escaped pointer strings.                                 |

Each location entry has a unique `pointer` and the six integer fields `start`, `end`, `startLine`, `startColumn`, `endLine`, and `endColumn`. It may have the boolean `authoredId` when Core supplies that value. Each pointer identifies its object in the emitted AST under [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901.html). Use the empty string for the document root, escape `~` and `/` in tokens, and use zero-based decimal indices for arrays. A pointer is valid for the AST with the recorded digest.

Use the positions returned by public Core `getV4SourceSpan()` on the original parsed object before serialization. `start` and `end` are zero-based offsets in the original decoded UTF-16 string, with the end excluded. Line and column pairs are one-based. Preserve Core's coordinate values across BOM, CRLF, and supplementary characters. These positions follow [LANGUAGE §9](LANGUAGE.md#9-registry-source-mapping-and-canonical-bytes).

Omit objects for which Core supplies no span, including synthetic values without source locations. A default value or primitive field receives no invented position or inherited parent span. An authored node with an inspection-only ID can still have a source span. Preserve `authoredId: false` for that entry. This parse projection contains no linked instances or expanded definition and invocation locations.

Encode the sidecar as UTF-8 [RFC 8785 JCS](https://www.rfc-editor.org/rfc/rfc8785.html) followed by one LF. The array order is part of the format. The sidecar identifies the single input by its digest and length. Its metadata contains no filesystem paths, filenames, timestamps, or excerpts. Sidecar destination errors omit local absolute paths, including caller-supplied absolute paths.

## Admission and retries

Before writing either file, check the input under its existing read boundary and each requested destination under its caller-selected output root. Apply [TOOLING §3](TOOLING.md#3-sdk-dispatch-and-io-admission) without expanding either boundary. The input file and both output destinations must be pairwise distinct, including aliases of the same filesystem object. For stdin, check the two destinations against each other. Reject escapes from an admitted output root and symlink destinations. An admission failure exits 1 with empty stdout and leaves both destinations untouched.

After those checks, parse the input and complete operations in this order.

1. Use the existing diagnostic channel. With `--diagnostics`, atomically create a new JSON diagnostic file and leave any existing file intact. The file contains the original diagnostics on parse rejection or an empty array on success. If the diagnostic write fails, report the error on stderr along with any original parse diagnostics, return status 1, and leave the sidecar untouched. With no diagnostic destination, parse rejections emit diagnostics on stderr. A parse rejection with successful diagnostic handling retains status 2 for syntax or encoding errors and leaves the sidecar untouched.
2. On a successful parse, verify the AST and sidecar bytes. Stage a new sidecar beside its destination and commit it atomically only while the destination is absent. A sidecar conflict or write failure returns status 1 with no partial sidecar. A diagnostic file completed in step 1 can remain. The atomic commit boundary is each individual file.
3. Emit the AST only after all requested outputs have succeeded. Every failure before this step leaves stdout empty. A stdout transport failure returns status 1 and leaves any completed files intact.

If the destination is an existing regular sidecar file, a repeat with byte-identical sidecar content succeeds without rewriting it. This rule also applies when a concurrent writer creates the destination first. A different source or AST digest, different content, or a different sidecar version is a destination conflict with status 1. Preserve the existing file. To repeat a request that completed a diagnostic write, use a fresh diagnostic path or omit `--diagnostics`. Consumers check the supported sidecar version, both digests, source length, pointer resolution, and span bounds before using positions. An unsupported version is a capability error, with status 4 for CLI tools that consume the map.
