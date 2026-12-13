# Changelog

## 4.0.0-beta.46

### Patch Changes

- [#95](https://github.com/wireweave/wireweave/pull/95) [`1657700`](https://github.com/wireweave/wireweave/commit/1657700e1de1dc75d0f0a5fc4864d8481886da5d) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Report the installed CLI and Core versions, canonical language and schema versions, and the bundled app runtime profile and digest with `wireweave --version`. Use `wireweave -V` for the installed CLI version on one line.

## 4.0.0-beta.45

### Patch Changes

- [#103](https://github.com/wireweave/wireweave/pull/103) [`73ace51`](https://github.com/wireweave/wireweave/commit/73ace5168de34a83bb48788a458774fbb9fe5cbc) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Fix cross-references in the bundled language and tooling documents and their public HTML pages.

## 4.0.0-beta.44

### Patch Changes

- [#97](https://github.com/wireweave/wireweave/pull/97) [`c27161c`](https://github.com/wireweave/wireweave/commit/c27161c75c62c8ac1c5ae1993870b89423fe2657) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Include boards at negative source coordinates in bounded Canvas and multi-page SVG output. Preserve the authored positions and native board dimensions while translating the rendered canvas inside its output frame.

## 4.0.0-beta.43

### Patch Changes

- [#93](https://github.com/wireweave/wireweave/pull/93) [`d3e936f`](https://github.com/wireweave/wireweave/commit/d3e936f2ceb2ec6c7b425af8c7b485490f9e6a2f) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Validate canonical V4 fragments through Core and the local CLI. Check authored references, module digests, component parameters and slots without requiring an app entry for a standalone fragment.

## 4.0.0-beta.42

### Patch Changes

- [#90](https://github.com/wireweave/wireweave/pull/90) [`c5f18e1`](https://github.com/wireweave/wireweave/commit/c5f18e1314c7f7a43dba769166828c7029182f31) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Export deterministic V4 parse location sidecars for file and stdin input. Link the CLI contract from the Core tooling resource.

## 4.0.0-beta.41

### Patch Changes

- [#86](https://github.com/wireweave/wireweave/pull/86) [`fa5f822`](https://github.com/wireweave/wireweave/commit/fa5f8222c0cd38cfb4bde259ece9cbf2e61ae71c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Preserve native click activation for associated form labels in compiled V4 apps.

## 4.0.0-beta.40

### Patch Changes

- [#84](https://github.com/wireweave/wireweave/pull/84) [`95237b4`](https://github.com/wireweave/wireweave/commit/95237b446761887bd7ab4330a2921a2d7ad1e5de) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Include the parameter declaration location in V4 link diagnostics for invalid arguments to imported components.

## 4.0.0-beta.39

### Patch Changes

- [#82](https://github.com/wireweave/wireweave/pull/82) [`7429ae9`](https://github.com/wireweave/wireweave/commit/7429ae96d6564d04926e82f61f18633dfb90c848) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Allow explicit button IDs on local Page previews so a modal can preview the same controls that the AppBundle linker requires to be addressed. Invalid and duplicate IDs are still rejected.

## 4.0.0-beta.38

### Patch Changes

- [#81](https://github.com/wireweave/wireweave/pull/81) [`fb088ca`](https://github.com/wireweave/wireweave/commit/fb088cadc6e36b906956756912de51d657e37893) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep the shared header visible when navigating to a new board with default focus, without overriding browser history or explicit focus.

## 4.0.0-beta.37

### Patch Changes

- [#80](https://github.com/wireweave/wireweave/pull/80) [`6d74502`](https://github.com/wireweave/wireweave/commit/6d74502c7558183da701f2f108f6c07b7a3042a4) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep the authored V4 navigation item current when the same page displays a different review variant.

## 4.0.0-beta.36

### Patch Changes

- [#79](https://github.com/wireweave/wireweave/pull/79) [`8b141e6`](https://github.com/wireweave/wireweave/commit/8b141e68d5aba463e0961f4f3509d97d65a0681e) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep local page preview dialogs in the page's style scope so typography and textarea sizing match surrounding content.

## 4.0.0-beta.35

### Patch Changes

- [#78](https://github.com/wireweave/wireweave/pull/78) [`61b1128`](https://github.com/wireweave/wireweave/commit/61b1128f1bed85b2f75a150afe35da168444264e) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Report the full rejected V4 route, including any authored variant, and distinguish a missing screen from an unknown variant in link diagnostics.

## 4.0.0-beta.34

### Patch Changes

- [#76](https://github.com/wireweave/wireweave/pull/76) [`b44e84e`](https://github.com/wireweave/wireweave/commit/b44e84e12c2c29d007d8e741499bbd815e1112ca) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Distinguish missing V4 import modules from stale digests in link diagnostics, with the target module and the declared and available digests.

## 4.0.0-beta.33

### Patch Changes

- [#75](https://github.com/wireweave/wireweave/pull/75) [`fdf1637`](https://github.com/wireweave/wireweave/commit/fdf16375e92eb70dd4b05f5977fcb2c8821d0784) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep shared-shell content and navigation usable at narrow widths by bounding viewport-relative horizontal padding in the standalone V4 accessible view. Fixed layouts retain their authored spacing.

## 4.0.0-beta.32

### Patch Changes

- [#74](https://github.com/wireweave/wireweave/pull/74) [`7b22fe6`](https://github.com/wireweave/wireweave/commit/7b22fe692ff832f2e8e2626f4ab41e6dd6f1240b) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Reveal and focus the destination screen after authored navigation in standalone site HTML.
  Restore the configured entry when browser Back returns to the original unfragmented address.

## 4.0.0-beta.31

### Patch Changes

- [#73](https://github.com/wireweave/wireweave/pull/73) [`659b70a`](https://github.com/wireweave/wireweave/commit/659b70a050f7318aa9b7635f4b5157b2420619b8) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Reveal the start of the destination screen in compiled V4 HTML after authored navigation from a scrolled screen.

## 4.0.0-beta.30

### Patch Changes

- [#72](https://github.com/wireweave/wireweave/pull/72) [`c4bdbe2`](https://github.com/wireweave/wireweave/commit/c4bdbe2345dd33809faf4978c16e9c9ce124a657) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Verify explicitly pinned offline schema reference closure, and optionally require it before linking and compiling a Core AppBundle. Schema instance validation and profile admission remain separate.

## 4.0.0-beta.29

### Patch Changes

- [#71](https://github.com/wireweave/wireweave/pull/71) [`506b876`](https://github.com/wireweave/wireweave/commit/506b87620632d797579c4c91a089a57a3ad477cc) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Verify that an installed Core schema and host-supplied private Registry schema match the host's selected source digests before offline validation.

## 4.0.0-beta.28

### Minor Changes

- [#69](https://github.com/wireweave/wireweave/pull/69) [`07f711b`](https://github.com/wireweave/wireweave/commit/07f711b7f7c3c656ff3bcb7764178cd72ee47462) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Expose authored V4 route transitions from a linked application. The graph keeps
  the linked source identities, handler guards, operation dependencies and exact
  targets used by Core's runtime.

## 4.0.0-beta.27

### Minor Changes

- [#68](https://github.com/wireweave/wireweave/pull/68) [`7cdca5c`](https://github.com/wireweave/wireweave/commit/7cdca5ca1db7bacf92e66fdb8a18a31493638182) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add a public printer for explicit parsed V4 module documents. It keeps authored
  module semantics and reference digests intact and rejects AST forms that the
  module printer cannot faithfully represent.

## 4.0.0-beta.26

### Patch Changes

- [#67](https://github.com/wireweave/wireweave/pull/67) [`9da0e8f`](https://github.com/wireweave/wireweave/commit/9da0e8f06aa1884503e965fe2a4062d801765821) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Expose an exact opt-in, syntax-only profile for one standalone V4 Page module. Bind its descriptor to Core package/catalog/source resources and explicitly exclude linking, rendering, full schema closure and host authority.

## 4.0.0-beta.25

### Patch Changes

- [#66](https://github.com/wireweave/wireweave/pull/66) [`64091e9`](https://github.com/wireweave/wireweave/commit/64091e9251e0b7c682946b5971a47c7497788bbd) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add an explicit bounded single-Page local execution preview with fixed hashed runtime, no external effects, and fail-closed unsupported-input diagnostics. Existing renderers remain unchanged.

## 4.0.0-beta.24

### Patch Changes

- [#65](https://github.com/wireweave/wireweave/pull/65) [`ded6ac6`](https://github.com/wireweave/wireweave/commit/ded6ac64ca7fa8a996e41d2d2ab2c52ea5c9e3f5) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep both edges of oversized single-page HTML documents scroll-reachable, including SDK fullDocument output, while safely centering boards that fit. Multipage framing is unchanged.

## 4.0.0-beta.23

### Patch Changes

- [#64](https://github.com/wireweave/wireweave/pull/64) [`4d4166a`](https://github.com/wireweave/wireweave/commit/4d4166aedd3738149924485e4a351f548edef08c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep oversized fixed renderSite boards reachable from both horizontal edges while preserving centered placement when the authored board fits.

## 4.0.0-beta.22

### Patch Changes

- [#63](https://github.com/wireweave/wireweave/pull/63) [`979c06f`](https://github.com/wireweave/wireweave/commit/979c06f3978c8e28dce5580337b8a74d3aeac47f) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep native tables in local scroll containers in opt-in legacy Reflow, with keyboard entry only for visible overflowing regions and text following root text sizing. Preserve Fixed mode, authored tabindex and positioned drawings.

## 4.0.0-beta.21

### Patch Changes

- [#62](https://github.com/wireweave/wireweave/pull/62) [`e80f430`](https://github.com/wireweave/wireweave/commit/e80f430a15d1c505aca1be046f3f5be193ef8768) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add optional caller-localized Fixed/Reflow presentation controls to legacy renderSite, preserving one DOM and runtime, unsaved form values, modal focus and authored fixed dimensions. Existing callers remain unchanged unless they opt in; region-specific two-dimensional layouts still require separate verification.

## 4.0.0-beta.20

### Patch Changes

- [#59](https://github.com/wireweave/wireweave/pull/59) [`c5abc7e`](https://github.com/wireweave/wireweave/commit/c5abc7ebdc733d335d47cef4753c5823b1026633) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Associate visible captions with plain inputs, selects and sliders using native labels, preserving field layout and independent repeated controls without generating IDs. Icon-adorned inputs retain their existing rendering.

## 4.0.0-beta.19

### Patch Changes

- [#58](https://github.com/wireweave/wireweave/pull/58) [`510f9ae`](https://github.com/wireweave/wireweave/commit/510f9ae0d0959ea2c026d4820c07cd36fc0833dc) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Associate textarea controls with their authored visible labels for accessible naming and native label-click focus without generating additional IDs or changing layout.

## 4.0.0-beta.18

### Patch Changes

- [#57](https://github.com/wireweave/wireweave/pull/57) [`629c989`](https://github.com/wireweave/wireweave/commit/629c98967527bbbf7acbd027bf2659215a42ca98) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Give rendered modal dialogs the escaped nonblank authored title as their accessible name without adding title IDs or changing visible headings and scoped overlay identities.

## 4.0.0-beta.17

### Patch Changes

- [#56](https://github.com/wireweave/wireweave/pull/56) [`5e9029c`](https://github.com/wireweave/wireweave/commit/5e9029cd49ac0ce3c15567956daba0a22880e8c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Fix exported site modal focus entry, keyboard containment and safe focus restoration across close, Escape and route changes without changing authored board geometry.

## 4.0.0-beta.16

### Minor Changes

- [#44](https://github.com/wireweave/wireweave/pull/44) [`c833025`](https://github.com/wireweave/wireweave/commit/c83302598d76d131bed02c166842a5f0c77c0718) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add the public `/spec` language-source resource catalog and exact local resolver
  for immutable canonical guide and grammar bytes, with SHA-256 fingerprints,
  UTF-8 byte lengths, content-addressed identities and supplying package metadata.
  Unknown resource references return null without filesystem or network lookup.

  This additive source catalog does not provide a complete language profile,
  transitive schema closure, runtime fingerprint or browser conformance evidence.
  The external product Registry schema closure remains explicitly unavailable.

- [#46](https://github.com/wireweave/wireweave/pull/46) [`aea716c`](https://github.com/wireweave/wireweave/commit/aea716cf52460ed142481ff1fd40cd59ebffd975) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Expose the exact public DSL schema source and its declared external references through `@wireweave/core/spec` as partial schema evidence.

- [#45](https://github.com/wireweave/wireweave/pull/45) [`10d4289`](https://github.com/wireweave/wireweave/commit/10d4289106a8593fb8b096792f53ae52a2673857) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Expose a versioned DSL catalog fingerprint through `@wireweave/core/spec`.

### Patch Changes

- [#50](https://github.com/wireweave/wireweave/pull/50) [`4c9dfd5`](https://github.com/wireweave/wireweave/commit/4c9dfd57d180cbb897a4a457f18731589be3b5dd) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Honor the authored row alignment when rendering primary buttons and links in standalone V4 apps.

- [#51](https://github.com/wireweave/wireweave/pull/51) [`b730485`](https://github.com/wireweave/wireweave/commit/b7304850f502b3abafc6fb9ec88b8f66bf328600) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Use the documented zero gap for V4 stacks without an explicit gap. Preserve authored stack gaps and label-to-input spacing.

- [#47](https://github.com/wireweave/wireweave/pull/47) [`36c5d71`](https://github.com/wireweave/wireweave/commit/36c5d713c50bddebf227b367fc0b74f1b2676de1) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Keep standalone app HTML and its exact runtime CSP digest stable across package formats and downstream bundlers.

- [#49](https://github.com/wireweave/wireweave/pull/49) [`8bc5cdd`](https://github.com/wireweave/wireweave/commit/8bc5cdd248b3784ef7fb6b6c5f00f31d15d16e76) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Remove the standalone app document's default body margin so a fixed authored board fits a matching host viewport without extra horizontal overflow. Keep wider authored boards fixed and preserve genuine control overflow diagnostics.

  Clarify literal pixel units and intentional layout composition in the generation grammar guide.

- [#42](https://github.com/wireweave/wireweave/pull/42) [`045dde7`](https://github.com/wireweave/wireweave/commit/045dde7d537c75c6778df9b506c9d84f27988d95) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Use the tested Node.js 22.22.2 compatibility floor consistently across package engines, local tooling and installation guidance. Update vulnerable runtime and development dependency closures, including MCP SDK and its explicitly supplied patched Zod peer. Replace the abandoned, failing Packlint dependency with the existing strict packaging verifiers while retaining its command entry point.

  Clean installed-package verification preserves the environment's proxy and certificate routing while keeping credentials, lifecycle execution and unrelated user configuration isolated. This changes installation compatibility and verification, not language semantics or release channels.

- [#48](https://github.com/wireweave/wireweave/pull/48) [`6a9fb63`](https://github.com/wireweave/wireweave/commit/6a9fb639ae005626cf5c37719d20f29c76bc2ce2) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Give enabled primary V4 links and buttons pointer feedback while keeping disabled and keyboard-focus treatments distinct.

- [#48](https://github.com/wireweave/wireweave/pull/48) [`3523dfd`](https://github.com/wireweave/wireweave/commit/3523dfd9ebc60da40ae215186ef9c521319658ae) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Render primary V4 buttons and actionable links with a shared neutral treatment while preserving their native roles and keyboard behavior. The filled primary treatment takes precedence when a button also uses the ghost presentation.

## 4.0.0-beta.15

### Patch Changes

- [`1e91719`](https://github.com/wireweave/wireweave/commit/1e91719355a266bafb4a770526e2bb2789951d7e) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Validate embedded application assets and runtime event payloads before producing deterministic standalone HTML.

## 4.0.0-beta.14

### Minor Changes

- [`d8a0098`](https://github.com/wireweave/wireweave/commit/d8a0098746bf66dfde9a2e1ae6c2aac90c9b25be) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add deterministic Wireweave 4 SVG and Figma projections from trusted LinkedApp
  models. Preserve semantic identities, source maps and operation loss reports,
  keep legacy exporter signatures compatible, and expose the new local SVG path
  through the SDK catalog, CLI and MCP server without network access.

## 4.0.0-beta.13

### Patch Changes

- [`326dd9f`](https://github.com/wireweave/wireweave/commit/326dd9fd84ef886b69487ba9c6655067e43fe03b) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Remove unused internal helper imports from generated bundles while preserving shared module identity, standalone runtime execution, and external initialization imports.

- [`326dd9f`](https://github.com/wireweave/wireweave/commit/326dd9fd84ef886b69487ba9c6655067e43fe03b) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Protect HTTP MCP requests with bearer authentication, exact Host/Origin validation, bounded session admission and expiration, and isolated error handling. Publish a shared, fully annotated tool catalog with runtime argument validation, cancellation and bounded remote requests. Verify installed package initialization and local execution before release, update vulnerable dependencies, and document credentials and hosted-service privacy.

## 3.0.1

### Patch Changes

- [`3fcf716`](https://github.com/wireweave/wireweave/commit/3fcf71689e408c91583d437739dacd79c5b45e64) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Protect HTTP MCP requests with bearer authentication, exact Host/Origin validation, bounded session admission and expiration, cancellation, and isolated error handling. Publish a shared, fully annotated tool catalog and validate arguments before execution. Bound remote calls and reject redirects.

  Keep the Core 3 language while correcting published module/type paths, declaring the verified Node.js 22.13.0 runtime floor, updating vulnerable dependencies, and enforcing generated-source, packaging, and clean installed-client checks before release. Document credential separation and hosted-service privacy.

## 4.0.0-beta.12

### Major Changes

- [`7124690`](https://github.com/wireweave/wireweave/commit/7124690f6d0d2e109f5019b796ebe8000c36611c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Publish the Wireweave 4.0 AppBundle contract: deterministic module admission,
  linking, compilation, runtime interaction, source maps and standalone HTML
  artifacts. The 4.0 language/runtime contract is consumed by Studio through the
  published beta package rather than a source checkout or copied dist.

## 3.1.0-beta.11

### Patch Changes

- fix: keep layout state scoped per rendered document and normalize generated parser output

  Core now preserves layout state per rendered document instead of allowing one
  document's runtime state to affect another. Its generated parser and grammar
  metadata are also normalized deterministically so source and generated
  artifacts remain stable across builds.

## 3.1.0-beta.10

### Patch Changes

- [`a85390d`](https://github.com/wireweave/wireweave/commit/a85390d0b45b72de6db63afbe3bf2565ca0cd89c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix: stop the site gutter narrowing boards, and mark component invocations with `data-` instead of a class

  Two render defects, both found by rendering a real 14-board document and
  measuring the result rather than reading the markup.

  **The horizontal gutter came out of the board's own width.** `body` is a block
  box, so its `width: auto` resolves to the viewport minus its own horizontal
  padding: `padding: 24px` made the containing block 1440 - 24*2 = 1392px, while a
  board authored for the 1440px desktop viewport is a 1440px `.wf-page` that must
  not shrink (`flex-shrink: 0`, the fixed-layout invariant). Every desktop
  document therefore overhung its parent by 24px on each side and scrolled
  sideways. `box-sizing` cannot correct it — that reinterprets an *explicit\* width
  and there is none here. The gutter now applies only on the vertical axis, where
  a document scrolls by nature and the leading costs nothing; horizontally the
  board fills the viewport exactly as authored, and a board wider than the window
  still keeps its width and scrolls by its own overflow.

  **A component invocation carried a class no stylesheet defined.**
  `renderComponentUse` emitted `wf-component-instance`, which no rule in the
  generated CSS defined and nothing read. The wrapper declares `display: contents`
  so that it has no box and its children lay out as though it were not there;
  any rule giving it a box would defeat that, so there is no style the class could
  ever legitimately carry. The identity exists to be queried, not painted, and now
  lives only in the `data-wf-component` / `data-wf-instance` attributes that
  already carried it.

  The dead-CSS test previously checked one direction — a styled class must reach
  the markup. It now checks both, so a class the markup wears while the stylesheet
  leaves it undefined fails too. The documented boundary that component
  interactions require the linked path (`linkAndCompileApp`), because a handler in
  a definition targets an unbound parameter until the linker binds the
  invocation's inputs, is pinned by tests as well.

## 3.1.0-beta.9

### Minor Changes

- [`af53020`](https://github.com/wireweave/wireweave/commit/af5302012ce5654f9d5b225adaeaefa57af3854c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: `when=` — scope an element to the variant boards that draw it

  `variants=[loading, empty, ready]` says how many boards a page draws. It had no
  way to say which of them draws a given element, so every board drew everything
  and a screen's states could only differ by what a `visibleWhen` guard hid at
  runtime — which is a different thing, and visible in the artifact as controls the
  product does not have.

  `when=loading` scopes an element to one board; `when=[loading, empty]` scopes it
  to several. The list is a disjunction, and that is the reason the attribute
  exists: a guard offers only `equals`, so a block belonging to two conditions had
  to be authored twice, and two copies drift apart while a reviewer cannot tell
  whether the difference is deliberate. A header shared by three states is now one
  header. An element with no `when` is drawn on every board, so the common chrome
  of a screen stays written once and every document that predates the attribute
  renders unchanged.

  Orthogonal to `visibleWhen`, deliberately and testably. A guard is a runtime
  fact — the element is in every board's markup, carries `data-wf-visible-when`,
  and the site runtime shows and hides it as state changes. `when` is a build-time
  fact: the element is _absent_ from the markup of every board it does not name, so
  nothing can toggle it back. One element may carry both — `when=ready
visibleWhen={…}` means "only on the ready board, and there only while the guard
  passes" — and the two are kept in separate interfaces (`VariantScopedProps`,
  `GuardedOutcomeProps`) so a later refactor cannot quietly collapse them into one
  mechanism.

  Filtering happens inside `expandVariants`, at the moment each board is cloned,
  because that is the only point where the board's name is in hand: before
  expansion there is no board to ask about, and after it a separate pass would have
  to rediscover the association by walking the document again. The rule is one
  sentence — an element is drawn on a board iff its `when` set contains that
  board's variant — and the remaining cases fall out of it rather than being
  special-cased. A page declaring no `variants=` is an unnamed board, which no
  scope contains, so a `when` there draws the element nowhere; `validate()` reports
  that, along with a name absent from the page's own list and a child whose scope
  is disjoint from an ancestor's, because `when` deletes rather than styles and a
  silent misspelling costs the whole subtree.

  Every element accepts it, via `BOX_ATTRIBUTES` — which states a screen's piece
  belongs to is a property of the piece, not of what kind of piece it is. `page` is
  the one exception: a page _is_ a board, so scoping one would be a board naming
  which board it is drawn on.

  spec-surface-baseline: GREW — every element gained `when` (new writable syntax;
  no document stops validating).

## 3.1.0-beta.8

### Minor Changes

- [`2b9cea0`](https://github.com/wireweave/wireweave/commit/2b9cea0bbeb322ac70c29686cd56c8e504defa0e) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: `page … variants=[…]` — draw a screen's states as separate boards

  A screen usually has to be shown loading, empty, populated and failed. Until now
  the only way to say that was `states=` plus `visibleWhen` guards plus a control
  that flips the state, and all three costs land in the artifact: the wireframe
  carries state-switching buttons the product does not have, so a reviewer cannot
  tell them from real UI; only one condition is visible at a time; and any block
  two conditions share is written twice, because a guard has no disjunction.

  `variants=[loading, empty, ready]` moves the same information from a toggle
  inside the screen to an axis of the document. The page is drawn once per name, as
  that many independent boards, and none of them contains a way to switch — there
  is nothing to switch to, because the other states are already on the page beside
  it. The shared blocks stay shared, because it is still one authored body.

  This is orthogonal to `states`, which keeps its meaning unchanged. A state is a
  runtime value the site runtime flips and guards read; a variant is a property of
  the artifact. A page may declare both, and a page that does contributes its
  `states` once rather than once per board.

  Expansion happens in `expandVariants`, over the document, on the way to a
  rendered tree — the same place and for the same reasons as `repeat`. Not the
  parser, so the AST keeps the list, the printer writes it back out, and the corpus
  round-trip law holds. Before the renderer builds its anchor index, because that
  index is keyed by node object identity: boards sharing a child tree would leave
  every board but the first without a `data-wf-path`. Every board is therefore a
  distinct clone that keeps the `loc` of the page it came from, which is accurate —
  all of them originate at one span of source.

  Both render surfaces run the pass, so `render` counts the boards on its canvas
  and `renderSite` builds a screen for each, rather than each deciding separately
  what a variant is. Boards composed into a shell share that one shell, which is
  still emitted once, and each board gets its own id scope.

  Addressing keeps one resolution rule. The bare name still resolves — to the first
  variant, which is the one the author wrote first — so `navigate=orders` behaves
  as it always did, and each board is additionally addressable as `orders#loading`.
  The separator is `#` because a screen address is already a URL fragment, and
  because it cannot appear in a bare identifier, so a variant target must be
  written quoted and is visibly deliberate.

  Documents that declare no variants are unaffected: expansion returns them
  unchanged, identity included, and their screen model, canvas and site output are
  byte-for-byte what they were.

## 3.1.0-beta.7

### Minor Changes

- [`ef8f7c3`](https://github.com/wireweave/wireweave/commit/ef8f7c3032c9291c26ff941c954ad6513150e6ff) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: `repeat N { … }` — fold repeated siblings instead of pasting them

  Six identical skeleton cards had to be written out six times, so the duplication
  a wireframe language exists to avoid was being maintained by hand. `repeat 6 {
use skeletonCard() }` states the count once.

  It is deliberately a count and nothing else. There is no index variable: an
  index is what lets copies differ, and copies that differ are data binding rather
  than a wireframe. The feature narrows what has to be typed, not what can be
  expressed.

  `repeat` expands on the way to a rendered tree, in `expandRepeats`, and not in
  the parser. The AST keeps the node so the printer can write `repeat 6` back out
  and the round-trip law holds; expanding at parse time would return six bodies
  where the source had one. It is not expanded in the linker either, because
  `linkApp` runs only under `compileApp` while the CLI, SDK, MCP server, markdown
  plugin, editor extension and UX rules all reach the tree through `parse` and
  `render` — expansion there would leave the syntax inert everywhere else.

  Expansion runs over the whole document before the renderer builds its anchor
  index, because that index is keyed by node object identity: copies created
  afterwards would carry no `data-wf-path` and the anchor count would stop
  matching the index. Every copy is therefore a distinct clone. Copies keep the
  `loc` of the body they came from, which is accurate — all of them do originate
  at one span of source — and stay individually addressable through their anchor
  paths, which are child indices and so differ by position.

  `repeat 0` draws nothing and `repeat 1` draws the body once; both parse and
  validate. Negative and fractional counts are rejected by the grammar, which
  accepts only a non-negative integer. Nesting works and multiplies, so the guard
  is a budget on the expanded total rather than a cap on any single count:
  expansion past 500 nodes is refused, ten times the `MAX_PAGE_ELEMENTS` ceiling
  `ux-rules` already warns at, leaving an order of magnitude in which a document
  is complained about but still drawn.

## 3.1.0-beta.6

### Patch Changes

- [`8853f3a`](https://github.com/wireweave/wireweave/commit/8853f3ae77cc348c8527c2ccff032a7997cc1ce7) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix: check component parameter references wherever substitution reaches them

  A component body may reference a parameter anywhere a string value sits, and
  link-time substitution replaces all of them — it walks arrays and nested objects
  and skips only `loc`. Both reference checks, in `linkApp` and in `validate`,
  looked instead at a node's own top-level string properties. Substitution was
  deep while validation was shallow, and the asymmetry was the defect.

  A reference nested inside an interaction effect fell through the gap:

  ```
  component c(to: string) {
    button "x" on={event=click, effects=[{kind=navigate, target="$too"}]}
  }
  ```

  `$too` is not a declared parameter, but neither check inspected `effects[0]`, so
  no diagnostic was raised and the misspelling rendered as the literal string
  `"$too"` — a dead navigation target with nothing in the output to say so.

  Both call sites now share one traversal and one reference pattern, so
  substitution and validation cannot disagree about what a reference is or where
  one can appear. Undeclared references in nested objects and in arrays are
  reported with the same message and code as before; correct references and
  partial matches such as `"go to $to"` are unaffected.

## 3.1.0-beta.5

### Minor Changes

- [#40](https://github.com/wireweave/wireweave/pull/40) [`83c2329`](https://github.com/wireweave/wireweave/commit/83c2329840e027c92e86d9f523c8e782a944160c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: expose the shared anchor navigation intent and classify URL-shaped `navigate` targets as external transitions.

  fix: align the legacy `module` entrypoint with the published ESM file declared by `exports.import`.

- [#41](https://github.com/wireweave/wireweave/pull/41) [`8d7c014`](https://github.com/wireweave/wireweave/commit/8d7c014915c76aa299c42bf75935ddba9a992e66) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add reusable application components, deterministic multi-screen compilation, and typed prototype interactions.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: publish the DSL specification as a `./spec` export subpath

  `ATTRIBUTE_SPECS`, `COMPONENT_SPECS`, `GRAMMAR_ELEMENTS`, `BOX_ATTRIBUTES`,
  `INTERACTIVE_ATTRIBUTES` and the lookup helpers around them were already the
  single source the grammar derives from, but they were only reachable through
  the package root — a consumer that wanted the specification had to pull in the
  parser and renderer to get it.

  `@wireweave/core/spec` now serves that surface on its own, built as a separate
  entry so an editor-integration package pays for the spec and nothing else.
  `@wireweave/language-data` is the first consumer: it derives its element and
  attribute vocabulary from this subpath rather than restating it, which is what
  lets a new grammar element fail that package's build until its editor metadata
  exists.

  Additive — the same names remain exported from the root, and no existing entry
  point changed.

- [#39](https://github.com/wireweave/wireweave/pull/39) [`f4a7b36`](https://github.com/wireweave/wireweave/commit/f4a7b36061f8310ffcb9a933dd457c6d3b0d89cc) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: publish the verified named layout, slot, page-uses, and site-render contract for Wireweave beta.

  Component definition/invocation reuse remains out of scope until the full end-to-end contract is implemented and verified.

### Patch Changes

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix: stop accepting `visibleWhen` / `enabledWhen` on `page`

  Both attributes reached `page` through the shared box-attribute list, so
  `validate()` accepted them — while no renderer emitted anything for them and no
  runtime toggled anything, making the rendered output byte-identical with and
  without the guard. An author could write one, see no diagnostic, and get
  nothing.

  A guarded outcome is emitted by the component render path and read by the site
  runtime. A page is the board that path renders _into_, so there is no element
  for the guard to land on. The declaration is removed rather than the render path
  added: hiding a whole board on state has no meaning in the site shell, where the
  screen a viewer sees is chosen by navigation.

  Every other element that spreads the box list keeps both attributes; only
  `page`'s own surface narrows.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - chore: declare the supported Node version on every published package

  Six of the eight packages declared no `engines` at all, so npm installed them
  onto any Node version without a word. The two that did — `@wireweave/cli`
  (`>=18`) and `@wireweave/sdk` (`>=20`) — claimed support for runtimes nothing
  in this repository has ever built or tested against, and were unsatisfiable
  besides: both depend transitively on `@wireweave/core`, so their real floor was
  whatever core's is.

  All eight now declare `node: >=22.13.0`, the version `.nvmrc` pins and the only
  one CI runs. This narrows the advertised range for `cli` and `sdk`; it does not
  narrow what actually worked, it stops advertising support that was never there.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix: correct the legacy entry fields both packages publish

  `main` is the CommonJS fallback for resolvers that do not read `exports`, and
  `module` is the bundler convention for the ESM build. Both packages pointed
  `main` at the ESM `dist/index.js` while shipping a perfectly good
  `dist/index.cjs`, so a consumer old enough to fall back to `main` got ESM
  syntax it could not parse. `@wireweave/core` additionally set
  `module: dist/index.mjs`, a file tsup has never emitted — webpack, rollup, and
  any vite config that honours `module` resolved core to nothing.

  Both now match the rest of the workspace: `main: dist/index.cjs`,
  `module: dist/index.js`. Modern resolution is unaffected — the `exports` maps
  were already correct and take precedence.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix: serve CommonJS consumers CommonJS type declarations

  Each of these packages ships both an ESM and a CJS build but declared a single
  `exports` `"types"` entry pointing at the ESM `.d.ts`. TypeScript resolves types
  through the same condition it resolves code, so a consumer doing
  `require('@wireweave/core')` under `moduleResolution: node16`/`bundler` was
  handed declarations that only typecheck when the package is dynamically
  imported — the types said "ESM" while the code said "CJS".

  The maps now split `import` and `require`, each with its own `types`, matching
  the shape `@wireweave/agent-prompts` already used. Every subpath is covered, and
  the `.d.cts` files they point at were already being emitted. No entry point was added or
  removed and every path resolves to the same code as before.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - chore: declare `sideEffects: false` on the packages that have none

  Bundlers use this field to decide whether a module may be dropped entirely when
  none of its exports are used. Five packages qualified and none said so, which
  cost consumers dead code in every build that imported one of them for a single
  symbol.

  The claim is verified rather than asserted. `pnpm sideeffects:check` imports
  every `exports` entry of every package making the claim, each in its own
  process, and compares globals, builtin prototypes and `process.env` across the
  import while capturing stdout/stderr from outside and enforcing filesystem,
  process and worker access through Node's permission model. A package is covered
  the moment it adds the field, and the gate fails rather than passing vacuously
  if the set making the claim is ever empty.

- [`2f7cc70`](https://github.com/wireweave/wireweave/commit/2f7cc7042da1170bef2f103f7ac25c7d0db3f4c9) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - chore: serve core's source to the workspace and its dist to npm

  `packages/core` now points `main` / `module` at `src/index.ts` and adds a
  `development` condition to every `exports` entry, so TypeScript,
  typescript-eslint and Vite/Vitest read core's source instead of its build
  output. This removes the ordering dependency that made `lint`, `typecheck` and
  `test` observe a half-written `dist/` when run alongside `build` — a race that
  produced failures naming files the author never touched, and that vanished on
  re-run, which taught readers that red meant nothing.

  What npm receives is unchanged. A `publishConfig` block carries the dist-based
  `main` / `module` / `types` / `exports` map, and pnpm substitutes it at pack
  time; the packaging gate's `publint --strict` run asserts every substituted
  field resolves, and the tarball gate asserts the published archive contains
  exactly what those fields point at and nothing from `src/`.

## 3.1.0-beta.4

### Minor Changes

- [#41](https://github.com/wireweave/wireweave/pull/41) [`8d7c014`](https://github.com/wireweave/wireweave/commit/8d7c014915c76aa299c42bf75935ddba9a992e66) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - Add reusable application components, deterministic multi-screen compilation, and typed prototype interactions.

## 3.1.0-beta.3

### Minor Changes

- [#40](https://github.com/wireweave/wireweave/pull/40) [`83c2329`](https://github.com/wireweave/wireweave/commit/83c2329840e027c92e86d9f523c8e782a944160c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: expose the shared anchor navigation intent and classify URL-shaped `navigate` targets as external transitions.

  fix: align the legacy `module` entrypoint with the published ESM file declared by `exports.import`.

## 3.1.0-beta.2

### Minor Changes

- [#39](https://github.com/wireweave/wireweave/pull/39) [`f4a7b36`](https://github.com/wireweave/wireweave/commit/f4a7b36061f8310ffcb9a933dd457c6d3b0d89cc) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: publish the verified named layout, slot, page-uses, and site-render contract for Wireweave beta.

  Component definition/invocation reuse remains out of scope until the full end-to-end contract is implemented and verified.

## 3.1.0-beta.1

### Minor Changes

- [`506993d`](https://github.com/wireweave/wireweave/commit/506993dc040aa5702a5113d8bb5979ddb5f32c4f) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: button accessible-name attributes + shared unknown-icon placeholder + lucide overflow alias remap
  - `button` now accepts `aria` / `aria-label` (rendered as `aria-label`) and `title`
    (tooltip + fallback name), giving icon-only buttons a real accessible name
    (WCAG 4.1.2): `button "" icon="x" aria="Close"`. Only emitted when authored —
    buttons with visible text render unchanged.
  - Unknown icon names now render one canonical placeholder everywhere (icon node,
    button icon, input icon) via the new `renderUnknownIconSvg` export — a dashed
    circle with a `?` glyph plus a `title="Unknown icon: <name>"` hover — instead of
    leaking the raw DSL name as literal `[name]` text in button/input.
  - The overflow/kebab-menu aliases now target the real Lucide keys after the
    upstream rename: `more-horizontal` / `dots` → `ellipsis`, `more-vertical` /
    `dots-vertical` → `ellipsis-vertical` — none of the legacy names dead-end into
    the placeholder anymore.

### Patch Changes

- [`e1142b0`](https://github.com/wireweave/wireweave/commit/e1142b0e385a8919799cf9c1a1364c224ca52a7c) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - fix(renderer): keep multi-page canvas from shrinking and scope drawers to their board

  Two rendering fixes for the multi-page canvas, both instances of the fixed-layout
  invariant (see `no-responsive.md`):
  - `renderToHtml` wraps its output in a flex `<body>`. The multi-page `.wf-canvas`
    was a flex item without `flex-shrink: 0`, so it collapsed below its intrinsic
    width when the viewport was narrower than the canvas and the boards reflowed —
    the same defect the single-page `.wf-page` already guards against. The standalone
    wrapper now emits `.wf-canvas { flex-shrink: 0 }` (prefix-aware).
  - `.wf-drawer` used `position: fixed`, so a drawer inside a page escaped to the
    viewport top-left and overlapped other boards in canvas mode. It is now
    `position: absolute`, scoping it to its nearest positioned ancestor
    (`.wf-page` / `.wf-canvas-board`) — the same board-scoping the modal backdrop
    already uses.

## 3.1.0-beta.0

### Minor Changes

- [`2aebfc2`](https://github.com/wireweave/wireweave/commit/2aebfc22072764cb5bfc6d5579ef4e2855cf9918) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: opt-in source anchors (`data-wf-path` / `data-wf-loc`) + DOM↔AST↔source mapping APIs

  Add a `sourceAnchors` render option (default `false`, output byte-identical when off) that stamps each rendered component element with `data-wf-path` (page-relative index path) and `data-wf-loc` (source offset range). New extract APIs invert the mapping: `buildAnchorIndex` / `resolveAnchor` (path ↔ AST node), `getPageSource` / `getNodeSource` (path → DSL source slice), and `buildDomTree` (panel-ready DOM tree). Renderer injection and the index share a single path scheme, so the emitted anchors and the index can never diverge. Additive — existing class/`data-*` contracts are unchanged.

- [`2aebfc2`](https://github.com/wireweave/wireweave/commit/2aebfc22072764cb5bfc6d5579ef4e2855cf9918) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: deterministic extraction APIs — `extractScreenFields` (SSOT Screen field derivation) and `extractScreenTransitions` (multi-screen transition graph, including nav/dropdown/breadcrumb menu-item navigate/opens/toggles/action triggers)

- [`13f22ee`](https://github.com/wireweave/wireweave/commit/13f22ee7239d72cd4e31cb7b22802b4457e3b8a0) Thanks [@Seungwoo321](https://github.com/Seungwoo321)! - feat: canonical `.wf` printer — `printWireframe` (AST → deterministic canonical DSL text) and `formatWireframeCode` (parse + reprint). Single canonical form (fixed indentation, attribute ordering, quoting, blank-line policy) with tested round-trip laws: `parse(print(ast))` is structurally lossless, printing is an idempotent fixpoint, and canonical text reprints byte-identical.

## [3.0.0](https://github.com/wireweave/core/compare/v3.0.0-beta.0...v3.0.0) (2026-05-08)

## [3.0.0-beta.0](https://github.com/wireweave/core/compare/v2.8.0...v3.0.0-beta.0) (2026-05-08)

### ⚠ BREAKING CHANGES

- **renderer:** renderCanvas no longer emits chrome / grid / labels.
  The renderer now produces a single bounded `<div class="wf-canvas">` of the
  exact layout extent containing absolutely-positioned `<div class="wf-canvas-board">`
  wrappers. Hosts (dashboard infinite-canvas viewer, markdown-plugin, vscode-extension,
  SVG export) are responsible for chrome, grid, pan-zoom, and labels.

Removed:

- `CanvasChrome` type and `chrome` / `canvasBackground` options on `CanvasOptions`
- chrome routing in `render()` / `renderToSvg()`

Added:

- `page "X" at(x, y) { ... }` grammar — canvas coordinates resolved into
  `Page.x` / `Page.y` for explicit placement; pages without `at(...)` auto-flow
  horizontally with configurable gap (default 64px)
- `renderPage(page)` — pure single-page export primitive
- `renderCanvas(doc, opts?)` — multi-page composition (gap-only options)
- `layoutCanvas(pages, gap?)` — pure utility that returns `{ placed, width, height }`
  so hosts can compose their own DOM
- `PlacedPage` public type
- `data-page-x` / `data-page-y` / `data-page-w` / `data-page-h` /
  `data-page-title` attributes on each board for host-DOM communication

Migration:

- `renderCanvas(doc, { chrome: 'editor' })` → `renderCanvas(doc)` and let the host
  apply its own chrome (Figma-style grid is the dashboard editor's responsibility)
- `chrome: 'preview'` consumers (markdown-plugin, vscode-extension preview)
  already work — they don't pass `chrome` and now receive bare bounded layout

### Features

- **renderer:** multi-page canvas with bounded layout output ([a93548f](https://github.com/wireweave/core/commit/a93548fd484505da098d8e463da9d3df080572a1))

## [2.8.0](https://github.com/wireweave/core/compare/v2.7.1...v2.8.0) (2026-05-08)

### Features

- **renderer:** default vertical gap on main, tighter sidebar, visible breadcrumb separator ([27668b7](https://github.com/wireweave/core/commit/27668b778e4db6f0c0d93393a014cbd88085d3a9))

## [2.7.1](https://github.com/wireweave/core/compare/v2.7.1-beta.0...v2.7.1) (2026-03-23)

## [2.7.1-beta.0](https://github.com/wireweave/core/compare/v2.7.0...v2.7.1-beta.0) (2026-03-21)

### Bug Fixes

- **renderer:** prevent page shrinking in flex containers ([9d23737](https://github.com/wireweave/core/commit/9d2373786c57215bbfcfa67533ee47fe9d8298ff))

### Documentation

- **rules:** add fixed layout rendering philosophy ([96a503f](https://github.com/wireweave/core/commit/96a503f3154a7fcf68c1eefda2849bb6b0a534fa))

## [2.7.0](https://github.com/wireweave/core/compare/v2.7.0-beta.0...v2.7.0) (2026-03-17)

## [2.7.0-beta.0](https://github.com/wireweave/core/compare/v2.6.2...v2.7.0-beta.0) (2026-03-17)

### Features

- **storybook:** add storybook setup and component stories ([f40360c](https://github.com/wireweave/core/commit/f40360cb7d39717609d388017ca3c82504e6f1ad))

### Documentation

- **claude:** simplify core package documentation ([62db518](https://github.com/wireweave/core/commit/62db518280ebd7ee87606ecc461d99d32da75174))

## [2.6.2](https://github.com/wireweave/core/compare/v2.6.2-beta.0...v2.6.2) (2026-03-09)

## [2.6.2-beta.0](https://github.com/wireweave/core/compare/v2.6.1...v2.6.2-beta.0) (2026-03-09)

### Bug Fixes

- **renderer:** move annotations outside viewport overflow ([c593cfc](https://github.com/wireweave/core/commit/c593cfc1f7cadebb3a728d4465327623a21b60db))

## [2.6.1](https://github.com/wireweave/core/compare/v2.6.1-beta.2...v2.6.1) (2026-03-09)

## [2.6.1-beta.2](https://github.com/wireweave/core/compare/v2.6.1-beta.1...v2.6.1-beta.2) (2026-03-09)

## [2.6.1-beta.1](https://github.com/wireweave/core/compare/v2.6.1-beta.0...v2.6.1-beta.1) (2026-03-08)

## [2.6.1-beta.0](https://github.com/wireweave/core/compare/v2.6.0...v2.6.1-beta.0) (2026-03-07)

### Documentation

- **core:** update dependency table with deployment info ([a44cc6f](https://github.com/wireweave/core/commit/a44cc6fd300d3fb3a38c8e3e1b03b4f0cf95fe0b))

## [2.6.0](https://github.com/wireweave/core/compare/v2.6.0-beta.0...v2.6.0) (2026-03-07)

## [2.6.0-beta.0](https://github.com/wireweave/core/compare/v2.5.1...v2.6.0-beta.0) (2026-03-07)

### Features

- **divider:** add vertical divider support ([6353e6e](https://github.com/wireweave/core/commit/6353e6e15e26e51b6d8b8020551df02d8131b921))
- **styles:** add border utility class ([d13cc0e](https://github.com/wireweave/core/commit/d13cc0e600951ff5dbee3a0e01aee4b4b7ee5dc6))

### Documentation

- **deps:** remove obsolete package dependencies ([1f2808a](https://github.com/wireweave/core/commit/1f2808a3e0c7264810c8da35462e6527c503a98b))

## [2.5.1](https://github.com/wireweave/core/compare/v2.5.0...v2.5.1) (2026-03-04)

## [2.5.0](https://github.com/wireweave/core/compare/v2.4.0...v2.5.0) (2026-03-04)

### Features

- **annotation:** add marker and annotations panel components ([7493df8](https://github.com/wireweave/core/commit/7493df8469ba18348191d028a0d14b10e3b75868))

## [2.4.0](https://github.com/wireweave/core/compare/v2.3.1...v2.4.0) (2026-03-04)

### Features

- **export:** support Stack and Relative in Figma export ([6f72101](https://github.com/wireweave/core/commit/6f721018c1a13a18bd1d2ad2839aff1afadb317b))
- **layout:** add Stack and Relative layout components ([8de68a4](https://github.com/wireweave/core/commit/8de68a42026ba3be8dc78be730ada6126b3ff902))

## [2.3.1](https://github.com/wireweave/core/compare/v2.3.0...v2.3.1) (2026-02-27)

## [2.3.0-beta.0](https://github.com/wireweave/core/compare/v2.3.0...v2.3.1) (2026-02-27)

## [2.3.0](https://github.com/wireweave/core/compare/v2.2.0...v2.3.0) (2026-02-27)

### Features

- **renderer:** add background color appearance props ([d2cafc7](https://github.com/wireweave/core/commit/d2cafc7e4d2eab50d8d7314327bdb4e7b0c0d19e))

## [2.2.0](https://github.com/wireweave/core/compare/v2.2.0-beta.0...v2.2.0) (2026-02-25)

## [2.2.0-beta.0](https://github.com/wireweave/core/compare/v2.1.0...v2.2.0-beta.0) (2026-02-25)

### Features

- **renderer:** support custom size units for components ([93cd776](https://github.com/wireweave/core/commit/93cd776f54a3d95416ba65b1cc96fec5dfa47668))

## [2.1.0](https://github.com/wireweave/core/compare/v2.1.0-beta.0...v2.1.0) (2026-02-23)

## [2.1.0-beta.0](https://github.com/wireweave/core/compare/v2.0.2...v2.1.0-beta.0) (2026-02-23)

### Features

- **grid:** add scroll support to col component ([d88db60](https://github.com/wireweave/core/commit/d88db609a873460834a7f9521112e292edb2724b))

## [2.0.2](https://github.com/wireweave/core/compare/v2.0.2-beta.0...v2.0.2) (2026-02-09)

## [2.0.2-beta.0](https://github.com/wireweave/core/compare/v2.0.1...v2.0.2-beta.0) (2026-02-09)

### Bug Fixes

- **input:** handle input type attribute and select placeholder selection ([237e279](https://github.com/wireweave/core/commit/237e279fe645345b301680c10b0f1149963a80e3))
- **layout:** prevent header/footer from shrinking in flex layout ([e764a70](https://github.com/wireweave/core/commit/e764a70778f4bf3c85ed6fd2289e9abb1ded697b))
- **spec:** add missing name attribute to icon component ([632cfa2](https://github.com/wireweave/core/commit/632cfa22918334f7268b40b9c1ea94adefa6b093))

## [2.0.1](https://github.com/wireweave/core/compare/v2.0.1-beta.2...v2.0.1) (2026-01-24)

## [2.0.1-beta.2](https://github.com/wireweave/core/compare/v2.0.1-beta.1...v2.0.1-beta.2) (2026-01-24)

### Documentation

- **readme:** update logo path to docs site ([0396f21](https://github.com/wireweave/core/commit/0396f21889620d168635aa3251f3eddf6fad3b43))

## [2.0.1-beta.1](https://github.com/wireweave/core/compare/v2.0.1-beta.0...v2.0.1-beta.1) (2026-01-17)

### Documentation

- **changelog:** fix typo in breaking change description ([2c9158a](https://github.com/wireweave/core/commit/2c9158a0cecf318a43c5273a9afa440120b54573))

## [2.0.1-beta.0](https://github.com/wireweave/core/compare/v2.0.0...v2.0.1-beta.0) (2026-01-17)

### Bug Fixes

- **styles:** add flex display to card for gap support ([3483f2a](https://github.com/wireweave/core/commit/3483f2a5e07b6bae6549f2368309558cf4e7f7ab))

## [2.0.0](https://github.com/wireweave/core/compare/v2.0.0-beta.0...v2.0.0) (2026-01-17)

## [2.0.0-beta.0](https://github.com/wireweave/core/compare/v1.5.0...v2.0.0-beta.0) (2026-01-17)

### ⚠ BREAKING CHANGES

- **parser:** 'type=' attribute no longer auto-converts to 'inputType='

* Use 'inputType=email' instead of 'inputType=email' for input fields
* 'type=' now correctly fails validation as it conflicts with internal node type
* Consistent behavior across all components and validation layers

### Bug Fixes

- **parser:** remove type to inputType conversion ([a8fd619](https://github.com/wireweave/core/commit/a8fd619236feff6c262757431a7dc606d22dfa49))

## [1.5.0](https://github.com/wireweave/core/compare/v1.5.0-beta.0...v1.5.0) (2026-01-17)

## [1.5.0-beta.0](https://github.com/wireweave/core/compare/v1.4.1...v1.5.0-beta.0) (2026-01-17)

### Features

- add interactive attributes support (navigate, opens, toggles, action) ([f0523b9](https://github.com/wireweave/core/commit/f0523b9952f58ddead37d055e5705bbcde320de2))

## [1.4.1](https://github.com/wireweave/core/compare/v1.4.1-beta.2...v1.4.1) (2026-01-17)

## [1.4.1-beta.2](https://github.com/wireweave/core/compare/v1.4.1-beta.1...v1.4.1-beta.2) (2026-01-17)

### Bug Fixes

- simplify width/height type check in renderToSvg ([0ab4910](https://github.com/wireweave/core/commit/0ab491058c38ee478bea284a1d489e8ad6dc355a))

## [1.4.1-beta.1](https://github.com/wireweave/core/compare/v1.4.1-beta.0...v1.4.1-beta.1) (2026-01-17)

### Bug Fixes

- support page width/height attributes in renderToSvg ([110c227](https://github.com/wireweave/core/commit/110c2275e9d6778c064a1816c8fa42eb722f32e0))

## [1.4.1-beta.0](https://github.com/wireweave/core/compare/v1.4.0...v1.4.1-beta.0) (2026-01-17)

### Bug Fixes

- use XML-compatible boolean attribute format for SVG foreignObject ([7e11028](https://github.com/wireweave/core/commit/7e110286fa5c0dff211e4505ba11ee8246a4a70b))

## [1.4.0](https://github.com/wireweave/core/compare/v1.4.0-beta.2...v1.4.0) (2026-01-17)

## [1.4.0-beta.2](https://github.com/wireweave/core/compare/v1.4.0-beta.1...v1.4.0-beta.2) (2026-01-17)

### Bug Fixes

- use theme background color for badge text instead of hardcoded white ([f847845](https://github.com/wireweave/core/commit/f8478457496df8d4a9361f6a1cc8cbd5ff9d16ca))

## [1.4.0-beta.1](https://github.com/wireweave/core/compare/v1.4.0-beta.0...v1.4.0-beta.1) (2026-01-17)

### Bug Fixes

- apply background option only to page element, not theme colors ([7312799](https://github.com/wireweave/core/commit/731279946e033a19d7c91f07f030160a91afce47))

## [1.4.0-beta.0](https://github.com/wireweave/core/compare/v1.3.0...v1.4.0-beta.0) (2026-01-17)

### Features

- **renderer:** add background option to RenderOptions ([626e71b](https://github.com/wireweave/core/commit/626e71b11fdd7ae08d10285a46e13badbda73465))

## [1.3.0](https://github.com/wireweave/core/compare/v1.3.0-beta.0...v1.3.0) (2026-01-17)

## [1.3.0-beta.0](https://github.com/wireweave/core/compare/v1.2.0-beta.3...v1.3.0-beta.0) (2026-01-17)

## [1.2.0-beta.3](https://github.com/wireweave/core/compare/v1.2.0...v1.2.0-beta.3) (2026-01-17)

### Features

- **renderer:** add theme support to SVG rendering ([3e0967b](https://github.com/wireweave/core/commit/3e0967ba2b1e481412d7f2de6c56cddd967a2b47))

### Refactoring

- remove UX validation engine and rules ([8f33508](https://github.com/wireweave/core/commit/8f33508a2f0e2ca31cddd724f32a9414b9ec42bd))

### Documentation

- add core package documentation ([0b4d81f](https://github.com/wireweave/core/commit/0b4d81f4f07f263797fb894e2a56e11361b3d249))

## [1.2.0](https://github.com/wireweave/core/compare/v1.2.0-beta.2...v1.2.0) (2026-01-14)

## [1.2.0-beta.2](https://github.com/wireweave/core/compare/v1.2.0-beta.1...v1.2.0-beta.2) (2026-01-14)

### Documentation

- update README with new API documentation ([1a11246](https://github.com/wireweave/core/commit/1a112460420f96d36b260c85c067828b0d6ae2db))

## [1.2.0-beta.1](https://github.com/wireweave/core/compare/v1.2.0-beta.0...v1.2.0-beta.1) (2026-01-14)

## [1.2.0-beta.0](https://github.com/wireweave/core/compare/v1.1.0-beta.0...v1.2.0-beta.0) (2026-01-14)

### Features

- **grammar:** add simplified syntax for table and dropdown components ([3186c06](https://github.com/wireweave/core/commit/3186c06a8ef185f0e7a208acbed746fed34c7eb5))
- introduce analyze, diff, export, and ux-rules modules ([b704e2a](https://github.com/wireweave/core/commit/b704e2a3884b6bbbb9fe8568ee120efe049f1e04))

### Bug Fixes

- remove console.warn to fix DTS build error ([3152399](https://github.com/wireweave/core/commit/31523993552a37aada4bdd396889d4caca20bb6a))

### Refactoring

- **analyze:** restructure analysis module and metrics ([73ffabf](https://github.com/wireweave/core/commit/73ffabf4bbe10d48afb7387ee16f0f168e0c4acb))
- **diff:** modularize document comparison logic ([10390d5](https://github.com/wireweave/core/commit/10390d5116fb6624094d96851d8552b388f7894e))
- **export:** modularize Figma and JSON export functionality ([b7271f5](https://github.com/wireweave/core/commit/b7271f5c7aa8184bd5533644a09eda797756c633))
- **renderer:** modularize HTML rendering and remove legacy SVG renderer ([5688d98](https://github.com/wireweave/core/commit/5688d981a99fc10949490239b1f819444fe2ae58))

## 1.1.0-beta.0 (2026-01-10)

### Features

- add DSL spec and validation to core ([5bc446b](https://github.com/wireweave/core/commit/5bc446bbb9ee5c67b9230120c196ba36f1e3f29a))
- improve SVG renderer layout calculations ([79f03f5](https://github.com/wireweave/core/commit/79f03f5761ac2f9546c362f10a2a5882f4457951))

### Bug Fixes

- allow release-it to run on develop branch ([00ef735](https://github.com/wireweave/core/commit/00ef73546b404f2d2d721b3340ffed7db923be41))
- use npm latest version for beta versioning ([3467b78](https://github.com/wireweave/core/commit/3467b78b057fd78a76863c09a330bb4153fb4c67))

### Refactoring

- use release-it preRelease for beta versioning ([0c2ed10](https://github.com/wireweave/core/commit/0c2ed105fc6ee705a26b60eeaf895dfd3ae67ab7))

## 1.1.0 (2026-01-07)

### Features

- add npm publish workflow with release-it ([cfde2cd](https://github.com/wireweave/core/commit/cfde2cd6d9bff50b60c2e741395f13a5d890cc1a))
- switch to OIDC trusted publishing ([81f1a99](https://github.com/wireweave/core/commit/81f1a99748b66024bbac052865ec9a8339019286))

### Bug Fixes

- add provenance flag for release-it npm publish ([25669ba](https://github.com/wireweave/core/commit/25669ba107250b50bd29ec55b866623523907b37))
- add repository field for npm trusted publishing ([0953696](https://github.com/wireweave/core/commit/09536962d993f0a16e00746e1d3c5dbf6a616553))
- inline tsconfig base for standalone build ([f823d45](https://github.com/wireweave/core/commit/f823d4583d7f2437cf471fcf696f5581b1126ac0))
- remove registry-url for OIDC trusted publishing ([b56a01f](https://github.com/wireweave/core/commit/b56a01f6bf02a83e9b924f185cbe96d6d3c7b24b))
- remove src from npm package files ([2eebd43](https://github.com/wireweave/core/commit/2eebd432b30a5e3eb5158bad09e1c54c072705d1))
- restore registry-url for OIDC ([caf569e](https://github.com/wireweave/core/commit/caf569ef322c2e16dd5480d0ae1b625121a8fcaa))
- skip npm auth check for OIDC trusted publishing ([4cd26da](https://github.com/wireweave/core/commit/4cd26dacf8b4236c074b8d0d6dcc296aa9ca3113))
- update npm to latest for trusted publishing ([36bd5bf](https://github.com/wireweave/core/commit/36bd5bf2a9d33968e3833c3ffdc10883452fc4cf))
- use GitHub raw URL for logo in README ([1893d13](https://github.com/wireweave/core/commit/1893d1366f6bb72575c764323a220d40efbad885))

### Performance

- disable sourcemap to reduce package size ([14d788f](https://github.com/wireweave/core/commit/14d788f3202d1c0fb6b4c9c6a8757b77b3029c75))
