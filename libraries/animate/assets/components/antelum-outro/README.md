# Antelum outro

Version 2. Ink ground, one horizon curve at the lower edge, then the `antelum-lockup` (symbol, "Antelum" beside it in 16:9 or under it in 9:16, "Before the light" under the name with its own mask rise and 1 px beam underline), then the url in muted Plex. The lockup is embedded in element.js, so the file stays standalone.

Knobs: `line` (tagline), `url` (empty hides it), `duration` (default 5 s), `holdMotion`.
Timeline (fractions of duration): curve 0 to 0.4, lockup from 0.08, url 0.62 to 0.8. Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16).

- Global: `window.AntelumOutro`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumOutro.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
