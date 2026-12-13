# Working on the Core implementation

A caller providing bytes and the same supported versions should get the same parse, diagnostics, runtime behavior and output. Work from the [language](../../docs/spec/LANGUAGE.md), [runtime](../../docs/spec/RUNTIME.md) and [tooling](../../docs/spec/TOOLING.md) contracts for the changed surface. Keep parsing, typed semantics and output projections on one linked model. File I/O, approvals, account state and product workflows belong to the caller.

When grammar or types change, regenerate from their registered sources and check a valid input plus the related refusal through the affected consumer. Keep package exports and bundled declarations aligned. Type checks, schema fixtures, browser behavior and the installed package are different evidence; report only what actually ran.
