# Antelum dot matrix

**Loud piece (owner decision, 2026-10-04).** Kept on purpose as a bold, attention-grabbing element even though a strict charter read scores it lower on brand fit. Use at most once per film or page, for a hero moment, never as a background.

A large numeral or short word drawn from a dot grid. A diagonal wave lights the glyph dots (white pop, then sky) while the other dots pass navy to #45627E and back; then it settles with a quiet repeating pass. Glyph dots are sampled from Outfit 600 text drawn offscreen.

Knobs: `text`, `ground`, `pitch` (24 px at 1080p), `waveAt`, `waveDur`, `holdMotion`.

- Global: `window.AntelumDotMatrix`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumDotMatrix.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
