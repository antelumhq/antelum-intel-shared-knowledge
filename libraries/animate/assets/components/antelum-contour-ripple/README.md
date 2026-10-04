# Antelum contour ripple

Living topographic background: marching-squares contour lines of a seeded height field, three parallax layers (far, mid, near) drifting at different rates, with a slow displacement wave. Low contrast (hairline #45627E at 16 to 34% on ink; navy at about 5 to 11% on paper) so text stays readable. Pure function of t.

Knobs: `ground`, `seed`, `speed` (0 for a still), `intensity`, `layers` 1 to 3, `paint`.

- Global: `window.AntelumContourRipple`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumContourRipple.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.

- Theme (Core tier): `config.theme = { ink, navy, paper, accent, accent2, muted, line, fontDisplay, fontText }`, Antelum values by default. Fonts must be local files.
