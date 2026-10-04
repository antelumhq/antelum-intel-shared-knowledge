# Antelum lockup

Brand lockup: the symbol (reversed on dark, plain on light), "Antelum" in Outfit 500 beside it (horizontal) or under it (stacked, one left edge), and "Before the light" under the name in IBM Plex Sans 500, uppercase, 0.16em. The symbol settles, the name rises from a mask, then about 0.3 s after the name settles the tagline rises from its own mask while a 1 px beam underline draws left to right. The tagline never shows without the name (gated in code).

Knobs: `variant` horizontal|stacked, `ground` dark|light, `size` (1 = symbol 240 px wide at 1080p), `at` (start second), `name`, `tagline`, `symbolMode` draw|present, `paint`, `fit`, `holdMotion` (0 for stills).
API: `symbolRect()` returns the symbol box in container px (used by particle-assemble).
Timeline from `at`: symbol 0 to 0.7, name 0.4 to 0.9, tagline 1.2 to 1.7, underline 1.3 to 1.95.

- Global: `window.AntelumLockup`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumLockup.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
