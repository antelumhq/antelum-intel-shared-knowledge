# Antelum beam scan

A 1 px beam sweeps across a card and reveals the "After" layer (clean table) under the "Before" layer (messy table). Cells that changed get a short sky underline as the beam passes. Sample data is invented and tagged "Illustrative".

Knobs: `before`, `after` (arrays of rows), `head`, `beforeLabel`, `afterLabel`, `ground`, `at`, `dur`, `illustrative`.

- Global: `window.AntelumBeamScan`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumBeamScan.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
