---
'@wireweave/core': patch
---

Honor the legacy `renderToSvg` padding option for single pages and composed canvases. Automatic dimensions grow to fit the padding, while explicit viewport dimensions stay fixed. Default, zero-padding, and V4 output remain unchanged.
