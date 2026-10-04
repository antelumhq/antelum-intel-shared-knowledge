# Antelum isometric stack

Three isometric data layers (Raw, Cleaned, Ready) drop and stack with a power4.out deceleration (no bounce); each gets a label and a count that rolls up. Raw is scattered, Cleaned and Ready are aligned. The data-platform metaphor.

Knobs: `labels`, `counts`, `unit`, `ground`, `illustrative`, `seed`, `holdMotion`.

- Global: `window.AntelumIsometricStack`, script `element.js`, preview `index.html`.
- Mount: `const p = window.AntelumIsometricStack.create({container, width, height, config:{}}); p.renderAt(t);`
- Both aspects: 1920x1080 and 1080x1920, chosen from the container shape.
- Fonts: `../../fonts/` (local woff2).
- Posters: `poster.png` (16:9) and `poster-portrait.png` (9:16), real rendered frames.
