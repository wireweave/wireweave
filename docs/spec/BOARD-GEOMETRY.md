# Board coordinates in canvas and static SVG output

## Persisting authored placement

A V4 page's explicit `attributes.x` and `attributes.y` locate it in the source canvas. A layout editor saving page placement preserves those coordinates, including negative values. When placement is automatic, preserve the omitted attributes. Changing the export selection or measuring a rendered board does not edit the page. See [Language §7](LANGUAGE.md).

The bounded canvas and the linked-app SVG exporter have different placement rules. In the canvas compatibility API, `layoutCanvas().placed` gives positions in canvas coordinates. The rendered canvas includes the source origin and the full board extents. Subtract the left and top of those bounds from a placed board's coordinates to locate it in the rendered canvas. For example, if the bounds start at `(-120, -80)`, a board placed there is drawn at `(0, 0)`. Its authored position and dimensions are preserved. See [Runtime §7](RUNTIME.md).

## Locating a board or control in a V4 SVG

For `renderToSvg(linkedApp, profile)` with `wireweave-static-svg-v1`, the returned `width`, `height` and SVG `viewBox` describe the exported frame. A selected board starts at the export origin. An all-board export lays out the boards in `manifest.boardRoutes` order using the profile width and gap. For example, with board width 390 and gap 64, the second board starts at SVG x=454. Exporting that board alone moves its SVG x to 0 even when its authored x is negative.

A viewer locating a board uses its route and the corresponding SVG board group. To locate a control identified by a source-map entry or an export loss, match its `renderedId` to the SVG element's `id` in that same artifact and measure the element in the displayed SVG. A source editor uses the source-map entry's module, identity and source span to locate the declaration. A source span measures text offsets. Neither the span nor the route supplies a pixel rectangle. See [Tooling §2](TOOLING.md).
