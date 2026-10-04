# Antelum data streams

Four to eight curved streams run from source chips into a hub. Packets travel along each path (path sampling), and the stream strokes thicken and carry more packets as volume grows. Chips on the left in 16:9, in two columns on top in 9:16, hub at the right or bottom.

Knobs: `sources` (4 to 8 labels), `hub`, `ground`, `seed`, `illustrative`, `growAt`, `growDur`.

- Global: `window.AntelumDataStreams`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumDataStreams.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
