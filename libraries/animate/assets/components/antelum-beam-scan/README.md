# Antelum beam scan

A 1 px beam sweeps across a card and reveals the "After" layer (clean table) under the "Before" layer (messy table). Cells that changed get a short sky underline as the beam passes. Sample data is invented and tagged "Illustrative".

Knobs: `before`, `after` (arrays of rows), `head`, `beforeLabel`, `afterLabel`, `ground`, `at`, `dur`, `illustrative`.

- Global: `window.AntelumBeamScan`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumBeamScan.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
- v3 craft: one column grid shared by both layers, fixed row height, AFTER and BEFORE labels outside the card, 1 px beam snapped to whole pixels, `holdMotion` 0 by default. For reduced motion, call `renderAt` with the settled time.
